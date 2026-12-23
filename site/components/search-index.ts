import type { CommandItem } from "interspan/pages";
import { color, colorDark, duration, ease, font, space, toHex } from "interspan/pages/tokens";
import { site } from "interspan/pages/registry";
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

/** Everything the search finds, built once when the site is built. Actions are added in the browser. */
export const searchItems: CommandItem[] = [
  // Each page under its nav group's name, so search and nav name things alike. The header's pages lead the first group.
  { group: "Start", title: "Overview", keywords: "docs", href: "/pages/" },
  { group: "Start", title: "Components", keywords: "all components", href: "/pages/components/" },
  { group: "Start", title: "Skills", keywords: "agent skill", href: "/skills/" },
  { group: "Start", title: "Blocks", keywords: "screens templates examples dashboard pricing sign in article changelog", href: "/blocks/" },
  ...GROUPS.filter((g) => g.name !== "Components").flatMap((g) =>
    g.items.map((i) => ({ group: g.name, title: i.name, href: i.href })),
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
