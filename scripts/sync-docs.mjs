import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { fromMarkdown } from "mdast-util-from-markdown";
import yaml from "js-yaml";

const root = fileURLToPath(new URL("../", import.meta.url));
const destination = "src/content/docs/projects/infrastructure";
const sources = [
  {
    repo: "release-workflows",
    required: "index setup naming secrets platform-publishing examples contributing migration troubleshooting",
  },
  {
    repo: "Hangar-Publish",
    required: "index setup configuration files dependencies examples troubleshooting",
  },
];
const local = process.env.HMLABS_DOCS_ROOT;
const marker = ".hmlabs-generated";
const decoder = new TextDecoder("utf-8", { fatal: true });

function git(cwd, ...args) {
  return execFileSync("git", args, {
    cwd,
    maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
}

function eligible(name) {
  if (name === "CONTRIBUTING.md" || name.startsWith("legal/")) return false;
  if (name.split("/").some(part => part.startsWith("."))) return false;
  if (!/\.(md|png|jpe?g|gif|webp|avif)$/i.test(name)) return false;
  if (!/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*\.[a-z0-9]+$/.test(name) ||
      /(?:^|\/)(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\/|\.)/.test(name)) {
    throw Error("Unsafe documentation path: " + name);
  }
  return true;
}

async function snapshot(repo, work) {
  const files = new Map();
  if (local) {
    const checkout = path.resolve(root, local, repo);
    const docs = path.join(checkout, "docs");
    if (!(await fs.lstat(docs)).isDirectory()) throw Error("Invalid docs directory");
    async function read(dir = "") {
      for (const entry of await fs.readdir(path.join(docs, dir), { withFileTypes: true })) {
        if (entry.name.startsWith(".")) continue;
        const name = path.posix.join(dir, entry.name);
        if (entry.isDirectory()) await read(name);
        else if (entry.isFile() && eligible(name)) files.set(name, await fs.readFile(path.join(docs, name)));
      }
    }
    await read();
    console.log(repo, "local working tree at", git(checkout, "rev-parse", "HEAD").toString().trim());
  } else {
    // A bare fetch never checks out or executes repository files.
    await fs.mkdir(work);
    git(work, "init", "--bare", "--quiet");
    git(work, "fetch", "--quiet", "--depth=1", "--no-tags",
      "https://github.com/HMLabs-Gaming/" + repo + ".git", "refs/heads/main");
    const sha = git(work, "rev-parse", "FETCH_HEAD").toString().trim();
    console.log(repo, sha);
    const entries = git(work, "ls-tree", "-rz", sha, "--", "docs/").toString().split("\0");
    for (const entry of entries) {
      const match = /^100644 blob ([a-f0-9]+)\tdocs\/(.+)$/.exec(entry);
      if (match && eligible(match[2])) files.set(match[2], git(work, "cat-file", "blob", match[1]));
    }
  }
  return files;
}

function rewrite(body, name, files, repo, assets) {
  const edits = [];
  const base = "https://github.com/HMLabs-Gaming/" + repo;
  const prefix = "/projects/infrastructure/" + repo.toLowerCase() + "/";
  function visit(node) {
    if (node.type === "html") throw Error("Unsupported Markdown in " + name);
    if (node.type === "code") {
      const lines = body.slice(node.position.start.offset, node.position.end.offset).split("\n");
      const fence = /^(?: {0,3})(```+|~~~+)/.exec(lines[0]);
      const closing = lines.at(-1).trim();
      if (fence && (lines.length < 2 || !closing.startsWith(fence[1]) ||
          closing.split("").some(char => char !== fence[1][0]))) {
        throw Error("Unclosed code block in " + name);
      }
    }
    if (node.url) {
      const url = node.url;
      if (/^(https?:\/\/|mailto:|#)/i.test(url)) return;
      if (/^[a-z]+:|^\/\/|\\|[\x00-\x20]/i.test(url)) throw Error("Unsafe link in " + name);
      const [, raw, suffix] = /^([^?#]*)(.*)$/.exec(url);
      const target = path.posix.normalize(path.posix.join(
        raw.startsWith("/") ? "docs" : path.posix.dirname("docs/" + name), decodeURIComponent(raw),
      )).replace(/\/$/, "");
      if (target.startsWith("../") || target === "..") throw Error("Link outside repository: " + url);
      let href;
      if (!target.startsWith("docs/") && target !== "docs") {
        href = base + (raw.endsWith("/") ? "/tree/main/" : "/blob/main/") + target.split("/").map(encodeURIComponent).join("/");
      } else {
        const file = target === "docs" ? "index.md" : target.slice(5);
        const page = [file, file + ".md", file + "/index.md"].find(candidate => candidate.endsWith(".md") && files.has(candidate));
        if (page) {
          href = prefix + page.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "/");
        } else if (files.has(file)) {
          assets.add(file);
          href = "./" + path.posix.relative(path.posix.dirname(name), file);
        } else {
          throw Error("Missing link target in " + name + ": " + url);
        }
      }
      const { start, end } = node.position;
      const source = body.slice(start.offset, end.offset);
      const delimiter = node.type === "definition" ? "]:" : "](";
      const offset = source.indexOf(url, source.lastIndexOf(delimiter) + delimiter.length);
      if (offset < 0) throw Error("Unsupported link syntax in " + name);
      edits.push([start.offset + offset, url.length, href + suffix]);
    }
    node.children?.forEach(visit);
  }
  visit(fromMarkdown(body));
  for (const [offset, length, value] of edits.reverse()) {
    body = body.slice(0, offset) + value + body.slice(offset + length);
  }
  return body;
}

async function prepare(source, files, stage) {
  const { repo, required } = source;
  for (const page of required.split(" ")) {
    if (!files.has(page + ".md")) throw Error(repo + ": missing " + page + ".md");
  }
  const output = path.join(stage, repo.toLowerCase());
  const assets = new Set();
  const orders = new Set();
  const generated = [];
  async function save(name, content) {
    const dest = path.join(output, name);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, content, { flag: "wx" });
    generated.push(name);
  }
  for (const [name, bytes] of files) {
    if (!name.endsWith(".md")) continue;
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]+)$/.exec(decoder.decode(bytes));
    if (!match) throw Error(repo + ": invalid frontmatter in " + name);
    const meta = yaml.load(match[1], { schema: yaml.JSON_SCHEMA });
    const { title, description, sidebar } = meta;
    if (![title, description].every(value => typeof value === "string" && value.trim()) ||
        !Number.isSafeInteger(sidebar?.order) || orders.has(sidebar.order) ||
        !match[2].trim()) throw Error(repo + ": invalid page metadata in " + name);
    orders.add(sidebar.order);
    const editUrl = "https://github.com/HMLabs-Gaming/" + repo + "/edit/main/docs/" + name;
    const header = yaml.dump({ title, description, sidebar: { order: sidebar.order }, editUrl });
    const body = rewrite(match[2].replace(/^\s*# [^\n]+\n/, ""), name, files, repo, assets);
    if (!body.trim()) throw Error("Empty page: " + name);
    await save(name, "---\n" + header + "---\n" + body);
  }
  for (const asset of assets) await save(asset, files.get(asset));
  await fs.writeFile(path.join(output, marker), JSON.stringify(generated));
}

async function checkExisting(dir) {
  const stat = await fs.lstat(dir).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!stat) return false;
  if (!stat.isDirectory() || !(await fs.lstat(path.join(dir, marker))).isFile()) {
    throw Error("Refusing to replace unmanaged directory: " + dir);
  }
  const files = new Set(JSON.parse(await fs.readFile(path.join(dir, marker), "utf8")));
  for (const entry of await fs.readdir(dir, { recursive: true, withFileTypes: true })) {
    const name = path.relative(dir, path.join(entry.parentPath, entry.name)).split(path.sep).join("/");
    if (entry.isDirectory() && [...files].some(file => file.startsWith(name + "/"))) continue;
    if (!entry.isFile() || (name !== marker && !files.has(name))) throw Error("Unexpected file: " + name);
  }
  return true;
}

let parent = root;
for (const part of destination.split("/")) {
  parent = path.join(parent, part);
  await fs.mkdir(parent).catch(error => { if (error.code !== "EEXIST") throw error; });
  if (!(await fs.lstat(parent)).isDirectory()) throw Error("Unsafe destination: " + parent);
}
const stage = await fs.mkdtemp(path.join(parent, ".sync-"));
const installed = [];
let preserve = false;
try {
  const snapshots = [];
  for (const { repo } of sources) {
    snapshots.push(await snapshot(repo, path.join(stage, repo + ".git")));
  }
  for (const [index, source] of sources.entries()) {
    await prepare(source, snapshots[index], stage);
  }
  for (const { repo } of sources) {
    const name = repo.toLowerCase();
    const dest = path.join(parent, name);
    const backup = path.join(stage, name + ".backup");
    const exists = await checkExisting(dest);
    if (exists) await fs.rename(dest, backup);
    installed.push({ dest, backup, exists });
    await fs.rename(path.join(stage, name), dest);
  }
} catch (error) {
  preserve = true;
  for (const { dest, backup, exists } of installed.reverse()) {
    await fs.rename(dest, path.join(stage, path.basename(dest))).catch(error => {
      if (error.code !== "ENOENT") throw error;
    });
    if (exists) await fs.rename(backup, dest);
  }
  preserve = false;
  throw error;
} finally {
  if (!preserve) await fs.rm(stage, { recursive: true, force: true });
}
