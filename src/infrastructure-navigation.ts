import { defineRouteMiddleware } from "@astrojs/starlight/route-data";

export const onRequest = defineRouteMiddleware(({ locals, url }) => {
  const route = locals.starlightRoute;
  const infrastructure = route.sidebar.find(
    (entry) => entry.type === "group" && entry.label === "Infrastructure",
  );
  if (infrastructure?.type !== "group") return;

  for (const group of infrastructure.entries) {
    if (group.type !== "group") continue;
    const pages = group.entries.filter((entry) => entry.type === "link");
    const index = pages.findIndex((page) => page.href === url.pathname);
    if (index < 0) continue;

    route.sidebar = [
      ...route.sidebar.filter((entry) => entry.type === "link" && entry.label === "Projects"),
      { ...group, collapsed: false },
    ];
    route.pagination = { prev: pages[index - 1], next: pages[index + 1] };
    return;
  }

  const links = infrastructure.entries.flatMap((group) => {
    if (group.type !== "group") return [];
    const overview = group.entries.find(
      (entry) => entry.type === "link" && /^\/projects\/infrastructure\/[^/]+\/?$/.test(entry.href),
    );
    return overview?.type === "link" ? [{ ...overview, label: group.label }] : [];
  });
  route.sidebar = route.sidebar.map((entry) =>
    entry === infrastructure ? { ...infrastructure, entries: links } : entry,
  );
});
