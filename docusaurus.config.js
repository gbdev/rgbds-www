// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

import { readFile } from "node:fs/promises";
import { latestStable, versions as versionIds } from "./src/components/versions.js";

const versions = {
  current: {
    label: "master",
    path: "master",
  },
};
// Force the latest stable not to be at the docs' root
versions[latestStable] = {
  path: latestStable,
};

const lightCodeTheme = require('prism-react-renderer').themes.github;
const darkCodeTheme = require('prism-react-renderer').themes.dracula;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "RGBDS",
  tagline:
    "A free assembler/linker package for the Game Boy and Game Boy Color",
  url: "https://rgbds.gbdev.io",
  baseUrl: "/",
  favicon: "img/favicon.ico",
  organizationName: "gbdev",
  projectName: "rgbds-www",
  trailingSlash: false,

  markdown: {
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: "throw",
    }
  },

  future: {
    v4: {
      removeLegacyPostBuildHeadAttribute: true,
      useCssCascadeLayers: true,
      siteStorageNamespacing: true,
      fasterByDefault: true,
      mdx1CompatDisabledByDefault: true,
    }
  },

  presets: [
    [
      "@docusaurus/preset-classic",
      /** @type {import('@docusaurus/preset-classic').Options} */
      {
        docs: {
          sidebarPath: require.resolve("./sidebars.js"),
          sidebarCollapsible: false,
          // The upstream source of these pages' actual content is the man pages in the main repo, not the renders
          editUrl: function (info) {
            const match = /^(.+\.[157])\.mdx$/i.exec(info.docPath);
            return match
              ? `https://github.com/gbdev/rgbds/edit/master/man/${match[1]}` // It's only possible to edit on a branch
              : `https://github.com/gbdev/rgbds-www/edit/master/${info.versionDocsDirPath}/${info.docPath}`;
          },
          lastVersion: latestStable,
          versions,
        },
        blog: false,
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
        sitemap: {
          lastmod: "date",
          changefreq: "monthly",
        },
        pages: {
          editUrl: "https://github.com/gbdev/rgbds-www/tree/master",
        },
      },
    ],
  ],

  plugins: [
    function rspackConfig(context, options) {
      return {
        name: 'Rspack custom config',
        configureWebpack(config, isServer, utils, content) {
          return {
            module: {
              rules: [
                { // Pre-rendered man pages.
                  test: /\.[0-9]\.html$/,
                  sideEffects: false,
                  use: [
                    {
                      loader: 'html-loader',
                      options: {},
                      parallel: true,
                    },
                  ],
                },
              ],
            },
          };
        },
      };
    },
    function releaseDates(context, options) {
      // The version history table is the single source of truth for release dates
      const historyPath = `${context.siteDir}/src/pages/versions.mdx`;
      return {
        name: "release-dates",
        getPathsToWatch() {
          return [historyPath];
        },
        async loadContent() {
          const history = await readFile(historyPath, "utf8");
          const dates = {};
          for (const [, version, date] of history.matchAll(/^\| \[([^\]]+)\]\([^)]*\) \| (\d{4}-\d{2}-\d{2}) \|/gm)) {
            dates[`v${version}`] = date;
          }
          const missing = versionIds.filter((version) => !(version in dates));
          if (missing.length > 0) {
            throw new Error(`[release-dates] No release date found in ${historyPath} for: ${missing.join(", ")}`);
          }
          return dates;
        },
        async contentLoaded({ content, actions }) {
          actions.setGlobalData(content);
        },
      };
    },
    [
      "@docusaurus/plugin-content-docs",
      {
        id: "install",
        path: "install",
        routeBasePath: "install",
        sidebarPath: "./installSidebars.js",
      }
    ],
    [
      "@docusaurus/plugin-client-redirects",
      {
        redirects: [
          "gbz80.7",
          "rgbasm.1",
          "rgbasm.5",
          "rgbasm-old.5",
          "rgbds.5",
          "rgbds.7",
          "rgbfix.1",
          "rgbgfx.1",
          "rgblink.1",
          "rgblink.5",
        ].map((page) => {
          return { from: `/docs/${page}`, to: `/docs/${latestStable}/${page}` };
        }),
      },
    ],
    "docusaurus-plugin-matomo",
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      metadata: [
        { name: "og:image", content: "https://rgbds.gbdev.io/img/logo-lock.png" },
        { name: "og:image:width", content: "1002" },
        { name: "og:image:height", content: "250" },
        { name: "og:image:alt", content: "RGBDS' logo" },
        { name: "twitter:site", content: "@gbdev0" },
      ],
      navbar: {
        title: "RGBDS",
        logo: {
          alt: "RGBDS logo",
          src: "img/logo.svg",
        },
        items: [
          {
            to: "/docs",
            position: "left",
            label: "Docs",
          },
          {
            type: "docsVersionDropdown",
            position: "right",
            dropdownActiveClassDisabled: true,
          },
          {
            to: "/resources",
            position: "left",
            label: "Resources",
          },
          {
            to: "/faq",
            position: "left",
            label: "FAQ",
          },
          {
            to: "/install",
            position: "left",
            label: "Install",
          },

          {
            href: "https://github.com/gbdev/rgbds",
            className: "header-github-link",
            "aria-label": "GitHub repository",
            position: "right",
          },
        ],
      },
      footer: {
        style: "dark",
        links: [
          {
            title: "Docs",
            items: [
              {
                label: "GB ASM Tutorial",
                href: "https://gbdev.io/gb-asm-tutorial/",
              },
              {
                label: "Game Boy technical reference",
                href: "https://gbdev.io/pandocs",
              },
              {
                label: "Privacy Policy",
                href: "https://gbdev.io/privacypolicy",
              },
            ],
          },

          {
            title: "Community",
            items: [
              {
                label: "Discord",
                href: "https://gbdev.io/chat.html",
              },
              {
                label: "Mastodon",
                href: "https://fedi.gbdev.io/@gbdev",
              },
              {
                label: "Bluesky",
                href: "https://bsky.app/profile/gbdev.io",
              },
              {
                label: "Donate on OpenCollective",
                href: "https://opencollective.com/gbdev",
              },
            ],
          },
          {
            title: "More",
            items: [
              {
                label: "Homebrew Games",
                href: "https://hh.gbdev.io/",
              },
              {
                label: "Game Boy Development resources",
                href: "https://gbdev.io/resources.html",
              },
            ],
          },
        ],
        copyright: `Game Boy is a registered trademark. This project is not endorsed by Nintendo.<br/> Copyright © 1997-${new Date().getFullYear()} <a target="_blank" rel="noopener noreferrer" href="https://github.com/gbdev/rgbds/graphs/contributors">RGBDS contributors</a>.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
      algolia: {
        // Settings provided by Algolia
        appId: "1P240E1YI0",
        // Public API key: it is safe to commit it
        apiKey: "5f4297895f785d82d62d769d247d5e67",
        indexName: "gbdev",

        // It ensures that search results are relevant to the current language and version.
        contextualSearch: true,
      },
      matomo: {
        matomoUrl: 'https://stats.gbdev.io/',
        siteId: '1',
        phpLoader: 'matomo.php',
        jsLoader: 'matomo.js',
      },
    }),
};

export default config;
