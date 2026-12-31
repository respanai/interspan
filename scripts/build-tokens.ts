// tokens.ts -> tokens.css (what the components use) and interspan.tokens.json (W3C Design Tokens format, for other tools).
import { writeFileSync } from "node:fs";
import * as t from "../packages/pages/src/tokens.ts";

const px = (n: number) => (n === 0 ? "0" : `${n}px`);
/** A text size, or the unit every space and size is made of: n pixels, and more when the reader has set larger text in
 *  their browser. Never less, so a site that shrinks its root (html at 62.5%) keeps the sizes written here. */
const rem = (n: number) => `max(${px(n)}, ${num(n / 16)}rem)`;
const num = (n: number) => String(Math.round(n * 10000) / 10000);
/** A length that follows the unit: n is its value at 1440, where the unit is 8. */
const u = (n: number) => `calc(var(--interspan-unit) * ${num(n / t.unit.value)})`;
const lines = (rows: string[], indent = "  ") => rows.map((r) => indent + r).join("\n");

const ratio = (f: { desktop: readonly [number, number] }) => num(f.desktop[1] / f.desktop[0]);
const family = (f: object) => `var(--interspan-font-family-${"family" in f ? f.family : "sans"})`;
// Each role's size is one token, --interspan-text-<role>, and the surface's mode writes it. product: an app or docs on a
// desktop, fixed, never smaller than the same text on a phone. fluid: a marketing page, following the unit. touch, phone: under
// the desktop width. The font shorthands only read the size, so a surface has one size per role, whatever reads it.
const texts = (key: "product" | "fluid" | "touch") =>
  Object.entries(t.font).map(([name, f]) => {
    const fluid = `max(${px(f.floor)}, ${u(f.desktop[0])})`;
    const size = key === "touch" ? rem(f.touch) : key === "product" ? rem(Math.max(f.touch, f.desktop[0])) : "cap" in f ? `min(${fluid}, ${px(f.cap)})` : fluid;
    return `--interspan-text-${name}: ${size};`;
  });
const fonts = () => Object.entries(t.font).map(([name, f]) => `--interspan-font-${name}: ${f.weight} var(--interspan-text-${name})/${ratio(f)} ${family(f)};`);
const layout = (l: { margin: number; gutter: number; section: number }, length: (n: number) => string = px) => [
  `--interspan-layout-margin: ${length(l.margin)};`,
  `--interspan-layout-gutter: ${length(l.gutter)};`,
  `--interspan-layout-section: ${length(l.section)};`,
];
// Small follows the unit; large is a finger's height until five units are more. Neither is in em: a calc that uses one
// under a larger font would get another height.
const control = ([k, c]: [string, (typeof t.control)[keyof typeof t.control]]) => [
  // Small is drawn as the landing draws it: a finger-high box less a transparent band above and below, each band a whole pixel.
  `--interspan-control-${k}-height: ${c.tap ? `calc(var(--interspan-size-target) - 2 * round(down, (var(--interspan-size-target) - ${u(c.height)}) / 2, 1px))` : `max(${px(c.height)}, ${u(40)})`};`,
  `--interspan-control-${k}-padding: ${u(c.padding)};`,
];
const size = ([k, v]: [string, { value: number; fluid?: boolean; text?: boolean; css?: string }]) =>
  `--interspan-size-${k}: ${v.css ?? (v.fluid ? u(v.value) : v.text ? rem(v.value) : px(v.value))};`;

/** What a theme writes over a mode: its grays and its fill. The roles beside them point at these already. `null` is the plain page. */
const themed = (name: t.ThemeName | null, mode: "light" | "dark") => {
  const theme = name && t.themes[name], plain = mode === "light" ? t.palette : t.paletteDark;
  const grays = Object.keys(t.themes.cat.light) as t.PaletteName[];
  return [
    ...grays.map((k) => `--interspan-color-${k}: ${((theme && (theme[mode] as Partial<typeof plain>)[k]) || plain[k]).value};`),
    `--interspan-color-bg-inverse: ${theme ? theme.fill[mode].value : "var(--interspan-color-gray-9)"};`,
  ];
};
// On <html> a theme is the whole page's, in every part of it with a mode of its own too. On a tile of a ThemePicker
// (data-swatch) it is that tile's alone, whatever the page's is.
const themeCss = [...(Object.keys(t.themes) as t.ThemeName[]), null].map((name) => {
  const root = `:root[data-theme="${name}"]`, tile = `[data-swatch="${name ?? "plain"}"]`;
  const light = [...(name ? [root, `${root} .interspan[data-mode="light"]`] : []), tile];
  const dark = [...(name ? [`${root}[data-mode="dark"]`, `${root}[data-mode="dark"] .interspan:not([data-mode])`, `${root} .interspan[data-mode="dark"]`] : []), `[data-mode="dark"] ${tile}`];
  return `${light.join(",\n")} {
${lines(themed(name, "light"))}
}
${dark.join(",\n")} {
${lines(themed(name, "dark"))}
}${name ? `
${root}[data-mode="dark"] {
  background: ${t.themeColor(name, "dark").bg.value};
}` : ""}`;
}).join("\n");

const css = `/* Generated from tokens.ts by scripts/build-tokens.ts. Do not edit. */
:root {
${lines(Object.entries(t.color).map(([k, v]) => `--interspan-color-${k}: ${v.css ?? v.value};`))}

  --interspan-unit: ${rem(t.unit.value)};
  --interspan-unit-fluid: max(clamp(${px(t.unit.min)}, ${t.unit.vw}vw, ${px(t.unit.max)}), ${num(t.unit.min / 16)}rem);
${lines(t.space.map((n) => `--interspan-space-${n}: ${u(n)};`))}

${lines(Object.entries(t.fontFamily).map(([k, v]) => `--interspan-font-family-${k}: ${v};`))}
${lines(Object.entries(t.mark).map(([k, v]) => `--interspan-mark-${k}: ${v};`))}
${lines(Object.entries(t.fontWeight).map(([k, v]) => `--interspan-font-weight-${k}: ${v};`))}
${lines(Object.entries(t.font).map(([name, f]) => `--interspan-tracking-${name}: ${f.tracking === 0 ? "0" : `${f.tracking}em`};`))}

${lines(Object.entries(t.control).flatMap(control))}
${lines(Object.entries(t.size).map(size))}
${lines(Object.entries(t.gap).map(([k, v]) => `--interspan-gap-${k}: var(--interspan-space-${v.value});`))}
  --interspan-radius: ${px(t.radius.value)};
  --interspan-radius-surface: var(--interspan-radius);
  --interspan-radius-mark: var(--interspan-radius);
  --interspan-radius-bubble: var(--interspan-radius-surface);

${lines(Object.entries(t.duration).map(([k, v]) => `--interspan-duration-${k}: ${v.value}ms;`))}
${lines(Object.entries(t.ease).map(([k, v]) => `--interspan-ease-${k}: ${v.value};`))}
  --interspan-travel: ${px(t.travel.value)};
${lines(Object.entries(t.opacity).map(([k, v]) => `--interspan-opacity-${k}: ${v.value};`))}

  --interspan-layout-columns: ${t.columns};
${lines(layout(t.layout.desktop, u))}
}
/* The sizes, as an app or docs page sets them. A fluid surface (below) and narrower windows write the same tokens instead. */
:root {
${lines(texts("product"))}
}
/* The font tokens resolve again at every .interspan root and every fluid surface, so a family set on body or any element
   around it is used, and the sizes are the surface's own. */
:root,
.interspan,
[data-interspan-fluid] {
${lines(fonts())}
}
/* Fluid, for a marketing page only (Page fluid): on a desktop the unit follows the window, from ${px(t.unit.min)} to ${px(t.unit.max)},
   so a wide screen reads at a laptop's proportion, as the lab does. Everything made of the unit is worked out again here.
   An app or docs page never takes it: a wider window shows more, not the same thing bigger. */
@media (min-width: ${t.breakpoint.desktop}px) {
  [data-interspan-fluid] {
    --interspan-unit: var(--interspan-unit-fluid);
${lines(t.space.map((n) => `--interspan-space-${n}: ${u(n)};`), "    ")}
${lines(Object.entries(t.control).flatMap(control), "    ")}
${lines(Object.entries(t.size).filter(([, v]) => "fluid" in v && v.fluid).map(size), "    ")}
${lines(layout(t.layout.desktop, u), "    ")}
${lines(texts("fluid"), "    ")}
  }
}
/* Dark: on <html> itself too, so the page's own CSS outside an .interspan element reads the dark values. */
:root[data-mode="dark"],
.interspan[data-mode="dark"],
:root[data-mode="dark"] .interspan:not([data-mode]) {
${lines(Object.entries(t.colorDark).map(([k, v]) => `--interspan-color-${k}: ${v.css ?? v.value};`))}
  color-scheme: dark;
}
@media (prefers-reduced-motion: reduce) {
  :root {
    --interspan-travel: 0px;
  }
}
/* A mode switch changes every color at once, without a transition. */
:root[data-switching] *,
:root[data-switching] *::before,
:root[data-switching] *::after {
  transition: none !important;
}
/* Round, chosen by the site: on <html>, or on any part of a page. */
[data-shape="round"] {
  --interspan-radius: ${px(t.shape.control.value)};
  --interspan-radius-surface: ${px(t.shape.surface.value)};
  --interspan-radius-mark: ${px(t.shape.mark.value)};
}
:root[data-mono="roboto"] {
  --interspan-font-family-mono: ${t.mono.roboto.family};
}
:root[data-mode="dark"] {
  background: ${t.colorDark.bg.value};
  color-scheme: dark;
}
.interspan[data-mode="light"] {
${lines(Object.entries(t.color).map(([k, v]) => `--interspan-color-${k}: ${v.css ?? v.value};`))}
  color-scheme: light;
}
/* Themes, chosen by the reader (theme.tsx). */
${themeCss}
/* Under the desktop width the unit is fixed and so is the type. */
@media (max-width: ${t.breakpoint.desktop - 1}px) {
  :root {
    --interspan-unit: ${rem(t.unit.touch)};
${lines(layout(t.layout.tablet), "    ")}
${lines(texts("touch"), "    ")}
  }
}
@media (max-width: ${t.breakpoint.phone - 1}px) {
  :root {
${lines(layout(t.layout.phone), "    ")}
${lines(Object.entries(t.font).flatMap(([name, f]) => ("phone" in f ? [`--interspan-text-${name}: ${rem(f.phone)};`] : [])), "    ")}
  }
}
`;
// Colors must fit an sRGB screen, and text must be readable on its ground, in both modes.
const problems: string[] = [];
const luminance = (v: { l: number; c: number; h: number }) => {
  const [r, g, b] = t.toLinearRgb(v).map((x) => Math.min(1, Math.max(0, x)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const sets = [
  ["light", t.color], ["dark", t.colorDark],
  ...(Object.keys(t.themes) as t.ThemeName[]).flatMap((name) => [[`${name} light`, t.themeColor(name, "light")], [`${name} dark`, t.themeColor(name, "dark")]] as const),
] as const;
for (const [mode, set] of sets) {
  for (const [name, v] of Object.entries(set)) {
    if (t.toLinearRgb(v).some((x) => x < -0.002 || x > 1.002)) problems.push(`${mode} ${name} ${v.value} is outside sRGB`);
  }
  for (const [a, b] of t.distinct) {
    if (Math.abs(set[a].l - set[b].l) < 0.015) problems.push(`${mode} ${a} and ${b} are too close to tell apart`);
  }
  for (const [pairs, least] of [[t.readable, 4.5], [t.visible, 3]] as const) {
    for (const [text, ground] of pairs) {
      const [hi, lo] = [luminance(set[text]), luminance(set[ground])].sort((x, y) => y - x);
      const ratio = (hi + 0.05) / (lo + 0.05);
      if (ratio < least) problems.push(`${mode} ${text} on ${ground} is ${ratio.toFixed(2)} to 1, under ${least}`);
    }
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
writeFileSync(new URL("../packages/pages/src/tokens.css", import.meta.url), css);

// The same values in the W3C Design Tokens format (2025.10), so Figma, Style Dictionary and others can read them.
const dim = (n: number) => ({ value: n, unit: "px" });
const group = <T,>(type: string, entries: [string, T][], value: (v: T) => unknown, description?: (v: T) => string) => ({
  $type: type,
  ...Object.fromEntries(entries.map(([k, v]) => [k, { $value: value(v), ...(description ? { $description: description(v) } : {}) }])),
});
// A color as the format wants it: its OKLCH components, and the nearest sRGB hex for tools that cannot read them.
const hex = t.toHex;
const w3c = (v: { l: number; c: number; h: number; alpha?: number }) => ({ colorSpace: "oklch", components: [v.l, v.c, v.h], ...(v.alpha === undefined ? {} : { alpha: v.alpha }), hex: hex(v) });
const json = {
  color: group("color", Object.entries(t.color), w3c, (v) => v.use),
  colorDark: group("color", Object.entries(t.colorDark), w3c),
  space: group("dimension", t.space.map((n) => [String(n), n] as [string, number]), dim),
  font: group(
    "typography",
    Object.entries(t.font),
    (f) => ({
      fontFamily: `{fontFamily.${"family" in f ? f.family : "sans"}}`,
      fontWeight: f.weight,
      fontSize: dim(f.desktop[0]),
      lineHeight: f.desktop[1] / f.desktop[0],
      $extensions: { "ai.respan.interspan": { floor: dim(f.floor), touch: dim(f.touch), fluid: "max(floor, size / 8 * unit) on a desktop" } },
      letterSpacing: { value: f.tracking, unit: "em" },
    }),
    (f) => f.use,
  ),
  fontFamily: group("fontFamily", Object.entries(t.fontFamily), (v) => v.split(",").map((s) => s.trim().replace(/"/g, ""))),
  fontWeight: group("fontWeight", Object.entries(t.fontWeight), (v) => v),
  control: Object.fromEntries(Object.entries(t.control).map(([k, c]) => [k, { $type: "dimension", height: { $value: dim(c.height) }, padding: { $value: dim(c.padding) } }])),
  size: group("dimension", Object.entries(t.size), (v) => dim(v.value), (v) => v.use),
  gap: group("dimension", Object.entries(t.gap), (v) => dim(v.value), (v) => v.use),
  radius: { $type: "dimension", $value: dim(t.radius.value), $description: t.radius.use },
  shape: { round: group("dimension", Object.entries(t.shape), (v) => dim(v.value), (v) => v.use) },
  duration: group("duration", Object.entries(t.duration), (v) => ({ value: v.value, unit: "ms" }), (v) => v.use),
  opacity: group("number", Object.entries(t.opacity), (v) => v.value, (v) => v.use),
  breakpoint: group("dimension", Object.entries(t.breakpoint), dim),
};
writeFileSync(new URL("../packages/pages/interspan.tokens.json", import.meta.url), JSON.stringify(json, null, 2) + "\n");
console.log("tokens.css and interspan.tokens.json written");
