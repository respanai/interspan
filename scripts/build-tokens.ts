// tokens.ts -> tokens.css (what the components use) and interspan.tokens.json (W3C Design Tokens format, for other tools).
import { writeFileSync } from "node:fs";
import * as t from "../packages/pages/src/tokens.ts";

const px = (n: number) => (n === 0 ? "0" : `${n}px`);
const lines = (rows: string[], indent = "  ") => rows.map((r) => indent + r).join("\n");

const fonts = (key: "desktop" | "phone") =>
  Object.entries(t.font).map(([name, f]) => {
    const [fontSize, lineHeight] = f[key];
    return `--interspan-font-${name}: ${f.weight} ${px(fontSize)}/${px(lineHeight)} var(--interspan-font-family-${"family" in f ? f.family : "sans"});`;
  });
const layout = (l: { margin: number; gutter: number; section: number }) => [
  `--interspan-layout-margin: ${px(l.margin)};`,
  `--interspan-layout-gutter: ${px(l.gutter)};`,
  `--interspan-layout-section: ${px(l.section)};`,
];

const css = `/* Generated from tokens.ts by scripts/build-tokens.ts. Do not edit. */
:root {
${lines(Object.entries(t.color).map(([k, v]) => `--interspan-color-${k}: ${v.value};`))}

${lines(t.space.map((n) => `--interspan-space-${n}: ${px(n)};`))}

${lines(Object.entries(t.fontFamily).map(([k, v]) => `--interspan-font-family-${k}: ${v};`))}
${lines(Object.entries(t.fontWeight).map(([k, v]) => `--interspan-font-weight-${k}: ${v};`))}
${lines(Object.entries(t.font).map(([name, f]) => `--interspan-tracking-${name}: ${f.tracking === 0 ? "0" : `${f.tracking}em`};`))}

${lines(Object.entries(t.control).flatMap(([k, c]) => [`--interspan-control-${k}-height: ${px(c.height)};`, `--interspan-control-${k}-padding: ${px(c.padding)};`]))}
${lines(Object.entries(t.size).map(([k, v]) => `--interspan-size-${k}: ${px(v.value)};`))}
  --interspan-radius: ${px(t.radius.value)};

${lines(Object.entries(t.duration).map(([k, v]) => `--interspan-duration-${k}: ${v.value}ms;`))}
${lines(Object.entries(t.ease).map(([k, v]) => `--interspan-ease-${k}: ${v.value};`))}
  --interspan-travel: ${px(t.travel.value)};
${lines(Object.entries(t.opacity).map(([k, v]) => `--interspan-opacity-${k}: ${v.value};`))}

  --interspan-layout-columns: ${t.columns};
${lines(layout(t.layout.desktop))}
}
/* The font tokens resolve again at every .interspan root, so a family set on body or any element around it is used. */
:root,
.interspan {
${lines(fonts("desktop"))}
}
.interspan[data-mode="dark"],
:root[data-mode="dark"] .interspan:not([data-mode]) {
${lines(Object.entries(t.colorDark).map(([k, v]) => `--interspan-color-${k}: ${v.value};`))}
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
:root[data-mono="roboto"] {
  --interspan-font-family-mono: ${t.mono.roboto.family};
}
:root[data-mode="dark"] {
  background: ${t.colorDark.paper.value};
  color-scheme: dark;
}
.interspan[data-mode="light"] {
${lines(Object.entries(t.color).map(([k, v]) => `--interspan-color-${k}: ${v.value};`))}
  color-scheme: light;
}
@media (max-width: ${t.breakpoint.desktop - 1}px) {
  :root {
${lines(layout(t.layout.tablet), "    ")}
  }
}
@media (max-width: ${t.breakpoint.phone - 1}px) {
  :root {
${lines(layout(t.layout.phone), "    ")}
  }
  :root,
  .interspan {
${lines(fonts("phone"), "    ")}
  }
}
`;
// Colors must fit an sRGB screen, and text must be readable on its ground, in both modes.
const problems: string[] = [];
const luminance = (v: { l: number; c: number; h: number }) => {
  const [r, g, b] = t.toLinearRgb(v).map((x) => Math.min(1, Math.max(0, x)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
for (const [mode, set] of [["light", t.color], ["dark", t.colorDark]] as const) {
  for (const [name, v] of Object.entries(set)) {
    if (t.toLinearRgb(v).some((x) => x < -0.002 || x > 1.002)) problems.push(`${mode} ${name} ${v.value} is outside sRGB`);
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
      letterSpacing: { value: f.tracking, unit: "em" },
    }),
    (f) => f.use,
  ),
  fontFamily: group("fontFamily", Object.entries(t.fontFamily), (v) => v.split(",").map((s) => s.trim().replace(/"/g, ""))),
  fontWeight: group("fontWeight", Object.entries(t.fontWeight), (v) => v),
  control: Object.fromEntries(Object.entries(t.control).map(([k, c]) => [k, { $type: "dimension", height: { $value: dim(c.height) }, padding: { $value: dim(c.padding) } }])),
  size: group("dimension", Object.entries(t.size), (v) => dim(v.value), (v) => v.use),
  radius: { $type: "dimension", $value: dim(t.radius.value), $description: t.radius.use },
  duration: group("duration", Object.entries(t.duration), (v) => ({ value: v.value, unit: "ms" }), (v) => v.use),
  opacity: group("number", Object.entries(t.opacity), (v) => v.value, (v) => v.use),
  breakpoint: group("dimension", Object.entries(t.breakpoint), dim),
};
writeFileSync(new URL("../packages/pages/interspan.tokens.json", import.meta.url), JSON.stringify(json, null, 2) + "\n");
console.log("tokens.css and interspan.tokens.json written");
