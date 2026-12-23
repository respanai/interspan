import type { CommandItem } from "interspan/pages";
import { color, colorDark, duration, ease, font, space, toHex } from "interspan/pages/tokens";
import { repo } from "interspan/pages/registry";
import { parts } from "@/craft/rules";
import { CHART_ITEMS, COMPONENT_GROUPS, GROUPS, hrefOf } from "./nav";
import { PACKAGES } from "./packages";

const cssVar = (name: string) => `var(--interspan-${name})`;

/** A color token's line in dark mode: its dark value, found by its dark value. The search swaps these in while the page is dark. */
export const darkColorItems: Record<string, { trail: string; keywords: string }> = Object.fromEntries(
  Object.entries(colorDark).map(([name, c]) => [
    `color-${name}`,
    { trail: toHex(c), keywords: `${c.value} ${color[name as keyof typeof color].use} ${cssVar(`color-${name}`)}` },
  ]),
);

/** What people type for a page that is not a component. Components carry theirs in nav.ts. */
const PAGE_WORDS: Record<string, Record<string, string>> = {
  Start: {
    Install: "setup getting started quickstart next.js nextjs vite react solid solidjs solidstart typescript tailwind css shadcn npx cli registry upgrade update migration lint strict ssr router fonts accessibility a11y",
    Hooks: "useCopy useMode chooseMode useMono createCopy clipboard format currency number duration",
    Language: "translate translation i18n internationalization localization locale spanish words dates",
    "Docs sites": "docs framework docs shell markdown mdx openapi api reference sidebar nextra mintlify",
    Agents: "llms.txt markdown ai claude cursor codex mcp shadcn registry",
    Changelog: "release version upgrade breaking changes",
  },
  Skills: {},
  Foundations: {
    Color: "palette colors border theme tailwind css variables tokens",
    Type: "font typography text size inter mono",
    Space: "spacing padding margin gap radius rounded corners z-index shadow",
    Layout: "grid stack row flex columns divider separator hr section breakpoints responsive mobile",
    Motion: "animation transition duration ease reduced motion",
    Mode: "dark mode light theme theming system",
  },
};

/** Everything the search finds, built once when the site is built. Actions are added in the browser. */
export const searchItems: CommandItem[] = [
  // Each page under its nav group's name, so search and nav name things alike. The header's pages lead the first group.
  { group: "Start", title: "Overview", keywords: "docs", href: "/pages/" },
  { group: "Start", title: "Components", keywords: "all components", href: "/pages/components/" },
  { group: "Start", title: "Skills", keywords: "agent skill claude cursor rules", href: "/skills/" },
  { group: "Start", title: "Blocks", keywords: "screens templates examples dashboard pricing sign in login article changelog settings", href: "/blocks/" },
  { group: "Start", title: "Create", keywords: "theme theming brand color palette tokens tailwind css variables", href: "/create/" },
  { group: "Start", title: "GitHub", keywords: "source repository issues license mit", href: `https://github.com/${repo}` },
  ...GROUPS.filter((g) => g.name in PAGE_WORDS).flatMap((g) =>
    g.items.map((i) => ({ group: g.name, title: i.name, href: i.href, keywords: PAGE_WORDS[g.name]?.[i.name] })),
  ),
  ...COMPONENT_GROUPS.flatMap((g) => g.items).map((i) => ({ group: "Components", title: i.name, href: hrefOf(i.name), keywords: i.also })),
  ...CHART_ITEMS.map((i) => ({ group: "Charts", title: i.name, href: hrefOf(i.name), keywords: i.also })),
  ...Object.entries(color).map(([name, c]) => ({
    group: "Tokens",
    title: `color-${name}`,
    trail: toHex(c),
    keywords: `${c.value} ${c.use} ${cssVar(`color-${name}`)}`,
    copy: cssVar(`color-${name}`),
  })),
  ...space.map((n) => ({ group: "Tokens", title: `space-${n}`, trail: `${n}px`, copy: cssVar(`space-${n}`) })),
  ...Object.entries(font).map(([name, f]) => ({
    group: "Tokens",
    title: `font-${name}`,
    trail: `${f.desktop[0]} / ${f.desktop[1]}`,
    keywords: `type ${f.use}`,
    copy: cssVar(`font-${name}`),
  })),
  ...Object.entries(duration).map(([name, d]) => ({
    group: "Tokens",
    title: `duration-${name}`,
    trail: `${d.value}ms`,
    keywords: `motion ${d.use}`,
    copy: cssVar(`duration-${name}`),
  })),
  ...Object.entries(ease).map(([name, e]) => ({
    group: "Tokens",
    title: `ease-${name}`,
    keywords: `motion ${e.value} ${e.use}`,
    copy: cssVar(`ease-${name}`),
  })),
  ...parts.flatMap((p) =>
    p.rules.map((r, i) => ({
      group: "Rules",
      title: r.rule,
      trail: `${p.name} ${i + 1}`,
      keywords: (r.kept ?? []).join(" "),
      href: `/skills/${p.name.toLowerCase()}/`,
    })),
  ),
  { group: "Actions", title: "Copy install command", keywords: "npm install package", copy: PACKAGES.react.install },
];
