// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

// https://astro.build/config
export default defineConfig({
  site: "https://hmlabs.eu",
  redirects: {
    "/links": "/",
    "/contact": "https://henrymeyer.de/contact/",
    "/imprint": "https://henrymeyer.de/legal/imprint/",
    "/legal/imprint": "https://henrymeyer.de/legal/imprint/",
    "/code-of-conduct": "https://henrymeyer.de/code-of-conduct/",
  },
  integrations: [
    starlight({
      title: "HMLabs",
      editLink: { baseUrl: "https://github.com/HMLabs-Gaming/hmlabs.eu/edit/main/" },
      routeMiddleware: ["./src/infrastructure-navigation.ts"],
      favicon: "/favicon.ico",
      components: {
        Footer: "./src/components/Footer.astro",
        Head: "./src/components/Head.astro",
        PageTitle: "./src/components/PageTitle.astro",
        TableOfContents: "./src/components/TableOfContents.astro",
      },
      social: [
        {
          icon: "discord",
          label: "Discord",
          href: "https://discord.gg/fuAx3waeHp",
        },
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/HMLabs-Gaming",
        },
        {
          icon: "link",
          label: "Links",
          href: "/",
        },
      ],
      sidebar: [
        {
          label: "Projects",
          slug: "projects",
        },
        {
          label: "Team",
          slug: "team",
        },
        {
          label: "Modpacks",
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: "HM Basic Play",
              collapsed: false,
              items: [
                {
                  label: "Overview",
                  slug: "projects/modpacks/hm-basic-play",
                },
                {
                  label: "Installation",
                  slug: "projects/modpacks/hm-basic-play/installation",
                },
                {
                  label: "Included Projects",
                  slug: "projects/modpacks/hm-basic-play/included-projects",
                },
              ],
            },
            {
              label: "JS Combat Pro",
              collapsed: false,
              items: [
                {
                  label: "Overview",
                  slug: "projects/modpacks/js-combat-pro",
                },
                {
                  label: "Installation",
                  slug: "projects/modpacks/js-combat-pro/installation",
                },
                {
                  label: "Included Projects",
                  slug: "projects/modpacks/js-combat-pro/included-projects",
                },
              ],
            },
            {
              label: "HM Life+",
              collapsed: true,
              items: [
                {
                  label: "Overview",
                  slug: "projects/modpacks/hm-lifep",
                },
                {
                  label: "Installation",
                  slug: "projects/modpacks/hm-lifep/installation",
                },
                {
                  label: "Included Projects",
                  slug: "projects/modpacks/hm-lifep/included-projects",
                },
              ],
            },
            {
              label: "JS Performance Core",
              collapsed: true,
              items: [
                {
                  label: "Overview",
                  slug: "projects/modpacks/js-performance-core",
                },
                {
                  label: "Installation",
                  slug: "projects/modpacks/js-performance-core/installation",
                },
                {
                  label: "Included Projects",
                  slug: "projects/modpacks/js-performance-core/included-projects",
                },
              ],
            },
            {
              label: "HMT Pack",
              collapsed: true,
              items: [
                {
                  label: "Overview",
                  slug: "projects/modpacks/hmt-pack",
                },
                {
                  label: "Installation",
                  slug: "projects/modpacks/hmt-pack/installation",
                },
                {
                  label: "Included Projects",
                  slug: "projects/modpacks/hmt-pack/included-projects",
                },
              ],
            },
          ],
        },
        {
          label: "Resource Packs",
          items: [
            // Each item here is one entry in the navigation menu.
            {
              label: "JS Green Ores",
              collapsed: false,
              items: [
                {
                  label: "Overview",
                  slug: "projects/resourcepacks/js-green-ores",
                },
                {
                  label: "Installation",
                  slug: "projects/resourcepacks/js-green-ores/installation",
                },
              ],
            },
            {
              label: "JS Cyan Ores",
              collapsed: true,
              items: [
                {
                  label: "Overview",
                  slug: "projects/resourcepacks/js-cyan-ores",
                },
                {
                  label: "Installation",
                  slug: "projects/resourcepacks/js-cyan-ores/installation",
                },
              ],
            },
            {
              label: "JS Removed Crosshair",
              collapsed: true,
              items: [
                {
                  label: "Overview",
                  slug: "projects/resourcepacks/js-removed-crosshair",
                },
                {
                  label: "Installation",
                  slug: "projects/resourcepacks/js-removed-crosshair/installation",
                },
              ],
            },
          ],
        },
        {
          label: "Mods",
          items: [
            {
              label: "HM Scoreboard Toggle",
              slug: "projects/mods/hm-scoreboard-toggle",
            },
            {
              label: "Attribute PVP Helper Reforged",
              slug: "projects/mods/attribute-pvp-helper-reforged",
            },
            {
              label: "Better Ping Display Reforged",
              slug: "projects/mods/better-ping-display-reforged",
            },
            {
              label: "No Void Damage",
              slug: "projects/mods/no-void-damage",
            },
            {
              label: "Villager Trade Analyzer",
              slug: "projects/mods/villager-trade-analyzer",
            },
            {
              label: "Ec & Wb Command",
              slug: "projects/mods/ecandwbcommand",
            },
          ],
        },
        {
          label: "Plugins",
          items: [
            {
              label: "HMTAPI",
              collapsed: true,
              items: [
                {
                  label: "Overview",
                  slug: "projects/plugins/hmtapi",
                },
                {
                  label: "Installation",
                  slug: "projects/plugins/hmtapi/installation",
                },
                {
                  label: "Configuration",
                  slug: "projects/plugins/hmtapi/configuration",
                },
                {
                  label: "Endpoints",
                  slug: "projects/plugins/hmtapi/endpoints",
                },
                {
                  label: "Placeholders",
                  slug: "projects/plugins/hmtapi/placeholders",
                },
                {
                  label: "Commands",
                  slug: "projects/plugins/hmtapi/commands",
                },
                {
                  label: "Status codes",
                  slug: "projects/plugins/hmtapi/status-codes",
                },
                {
                  label: "Security",
                  slug: "projects/plugins/hmtapi/security",
                },
                {
                  label: "Performance",
                  slug: "projects/plugins/hmtapi/performance",
                },
                {
                  label: "Troubleshooting",
                  slug: "projects/plugins/hmtapi/troubleshooting",
                },
              ],
            },
          ],
        },
        {
          label: "Infrastructure",
          items: [
            {
              label: "Release Workflows",
              collapsed: true,
              items: [{ autogenerate: { directory: "projects/infrastructure/release-workflows" } }],
            },
            {
              label: "Hangar Publish",
              collapsed: true,
              items: [{ autogenerate: { directory: "projects/infrastructure/hangar-publish" } }],
            },
          ],
        },
        {
          label: "Contribute",
          slug: "contribute",
        },
      ],
    }),
  ],
});
