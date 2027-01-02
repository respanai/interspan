// Interspan tokens. The one place a value is written.
// scripts/build-tokens.ts turns this file into tokens.css and interspan.tokens.json, the components take their
// types from it, and the docs read their tables from it. Change a value here and all of them follow.
//
// Names say what a thing is for, never what it looks like.
// Colors are named by role, then variant, then state: bg-subtle-hover is a background, the quiet one, under a pointer.

// Colors are written in OKLCH: lightness, chroma, hue. Equal lightness looks equally light to the eye, which hex
// and HSL cannot promise. So the grays share one hue and step in lightness only, and the hues share one lightness
// where they can, so none of them shouts over the others.
//
// There are two layers. The palette is the only place a color is written: nine grays, black and white, eight hues and
// the providers' own colors, and an honor's plate. Every role (bg, text, border, error, series-1…) points at one of them, or mixes two.
// Nothing has a color of its own: not video, not focus, not borders.
type Color = { l: number; c: number; h: number; alpha?: number; use: string; value: string; css?: string; ref?: string };
const round = (n: number) => Math.round(n * 1000) / 1000;
const oklch = (l: number, c: number, h: number, use = "", alpha?: number): Color => ({
  l: round(l),
  c,
  h,
  alpha,
  use,
  value: alpha === undefined ? `oklch(${round(l)} ${c} ${h})` : `oklch(${round(l)} ${c} ${h} / ${alpha})`,
});

const HUE = 90; // every gray, in both modes: a faint warmth
const TINT = 0.004; // the chroma of every gray
const gray = (l: number, use = "") => oklch(l, TINT, HUE, use);

// Three hues that an honor also takes, from the other mode.
const BANDS = {
  light: { teal: oklch(0.6, 0.1, 195, "A series"), purple: oklch(0.56, 0.15, 305, "A series"), pink: oklch(0.62, 0.16, 355, "A series") },
  dark: { teal: oklch(0.75, 0.11, 195), purple: oklch(0.72, 0.14, 305), pink: oklch(0.75, 0.14, 355) },
};

export const palette = {
  // Grays: 1 is the page, 9 is the ink. Dark mode turns the ramp over, so a step keeps its job in both.
  "gray-1": gray(0.991, "The page"),
  "gray-2": gray(0.961, "A quiet fill"),
  "gray-3": gray(0.921, "A fill under a pointer, a rule"),
  "gray-4": gray(0.88, "A fill held down or chosen, a menu's edge"),
  "gray-5": gray(0.767, "Faint marks: placeholders"),
  "gray-6": gray(0.65, "A field's line, the focus ring"),
  "gray-7": gray(0.535, "Meta text"),
  "gray-8": gray(0.46, "Secondary text"),
  "gray-9": gray(0.226, "Ink"),
  black: oklch(0, 0, HUE, "Video, the veil, shadows: the same in both modes"),
  white: oklch(1, 0, HUE, "Menus in light, words over video"),
  // Hues. Red, orange and green mean an outcome and nothing else. The rest tell things apart. No yellow.
  red: oklch(0.53, 0.17, 28, "Failed"),
  // Orange only reads as orange when it is lighter than red or blue. At the shared lightness it turns brown, so it sits higher.
  orange: oklch(0.64, 0.14, 55, "Warning"),
  green: oklch(0.53, 0.15, 147, "Good outcome"),
  blue: oklch(0.579, 0.186, 268, "Yours: the first series"),
  teal: BANDS.light.teal,
  purple: BANDS.light.purple,
  pink: BANDS.light.pink,
  brown: oklch(0.52, 0.07, 60, "A series"),
  // Providers: their own colors, for their series. The ones whose color is black or white take the text's.
  "provider-anthropic": oklch(0.672, 0.131, 39, "Anthropic's series"),
  "provider-google": oklch(0.63, 0.18, 260, "Google's series"),
  "provider-mistral": oklch(0.665, 0.214, 38, "Mistral's series"),
  "provider-meta": oklch(0.564, 0.24, 261, "Meta's series"),
  "provider-deepseek": oklch(0.592, 0.22, 270, "DeepSeek's series"),
  // An honor's plate is the reverse of the page, so its edge takes the other mode's pink, purple and teal.
  "honor-1": { ...BANDS.dark.pink, use: "An honor's edge" },
  "honor-2": { ...BANDS.dark.purple, use: "An honor's edge" },
  "honor-3": { ...BANDS.dark.teal, use: "An honor's edge" },
  update: oklch(0.56, 0.19, 268, "A new version waits: the button that brings it, under white words in both modes"),
  "honor-ground": oklch(0.145, 0, HUE, "An honor's plate"),
  "honor-ink": oklch(1, 0, HUE, "The picture and the name on it"),
};
export type PaletteName = keyof typeof palette;

// The dark palette changes lightness and nothing else, except where a hue would sink into the dark page.
export const paletteDark: Record<PaletteName, Color> = {
  "gray-1": gray(0.14),
  "gray-2": gray(0.21),
  "gray-3": gray(0.26),
  "gray-4": gray(0.32),
  "gray-5": gray(0.45),
  "gray-6": gray(0.5),
  "gray-7": gray(0.61),
  "gray-8": gray(0.74),
  "gray-9": gray(0.98),
  black: oklch(0, 0, HUE),
  white: oklch(1, 0, HUE),
  red: oklch(0.72, 0.15, 28),
  orange: oklch(0.72, 0.15, 55),
  green: oklch(0.72, 0.15, 147),
  blue: oklch(0.7, 0.15, 268),
  teal: BANDS.dark.teal,
  purple: BANDS.dark.purple,
  pink: BANDS.dark.pink,
  brown: oklch(0.68, 0.07, 60),
  "provider-anthropic": oklch(0.672, 0.131, 39),
  "provider-google": oklch(0.68, 0.15, 260),
  "provider-mistral": oklch(0.68, 0.2, 38),
  "provider-meta": oklch(0.64, 0.18, 261),
  "provider-deepseek": oklch(0.66, 0.17, 270),
  "honor-1": BANDS.light.pink,
  "honor-2": BANDS.light.purple,
  "honor-3": BANDS.light.teal,
  update: oklch(0.56, 0.19, 268, "A new version waits: the button that brings it, under white words in both modes"),
  "honor-ground": oklch(1, 0, HUE),
  "honor-ink": oklch(0.145, 0, HUE),
};

// Themes: a reader's own choice, for fun. A theme gives the grays one hue, much stronger than the page's own warmth, and the
// dark fill a color of its own. What means something (red, orange, green, the series) stays as it is.
const TINTS = {
  light: { l: [0.971, 0.941, 0.901, 0.856, 0.75, 0.63, 0.505, 0.43, 0.24], c: [1, 1.6, 2.2, 2.8, 3.2, 3.2, 3, 2.8, 2] },
  dark: { l: [0.17, 0.225, 0.275, 0.335, 0.46, 0.52, 0.64, 0.76, 0.965], c: [1, 1.2, 1.4, 1.6, 1.8, 1.8, 1.7, 1.4, 0.6] },
} as const;
type Theme = { light: Partial<Record<PaletteName, Color>>; dark: Partial<Record<PaletteName, Color>>; fill: { light: Color; dark: Color } };
const theme = (hue: number, tint: { light: number; dark: number }, fill: Theme["fill"]): Theme => {
  const grays = (mode: "light" | "dark") =>
    Object.fromEntries(TINTS[mode].l.map((l, i) => [`gray-${i + 1}`, oklch(l, round(tint[mode] * (TINTS[mode].c[i] ?? 1)), hue)])) as Partial<Record<PaletteName, Color>>;
  return { light: grays("light"), dark: grays("dark"), fill };
};
/** The themes by name. Their scenes are in theme-scene.ts. */
export const themes = {
  // Cream and ginger.
  cat: theme(68, { light: 0.014, dark: 0.013 }, { light: oklch(0.5, 0.115, 50), dark: oklch(0.8, 0.115, 65) }),
  // Pink, with a bow's red.
  ribbon: theme(355, { light: 0.0155, dark: 0.016 }, { light: oklch(0.54, 0.19, 5), dark: oklch(0.8, 0.105, 355) }),
  // Yellow and blue.
  critters: theme(98, { light: 0.026, dark: 0.013 }, { light: oklch(0.48, 0.15, 262), dark: oklch(0.86, 0.145, 95) }),
  // Sea and sky.
  otter: theme(225, { light: 0.014, dark: 0.016 }, { light: oklch(0.48, 0.09, 235), dark: oklch(0.8, 0.085, 220) }),
} as const satisfies Record<string, Theme>;
export type ThemeName = keyof typeof themes;

// A role points at a palette color or an earlier role, or mixes one into another (or into nothing, for a see-through color).
type Ref = string | { mix: string; amount: number; into: string | "transparent" };
const role = (use: string, light: Ref, dark: Ref = light) => ({ use, light, dark });
// A fill under a pointer moves toward the page; held down it moves half as far.
const HOVER = 92;
const PRESSED = 96;

const roles = {
  // Backgrounds
  bg: role("The page", "gray-1"),
  "bg-subtle": role("Quiet fill: secondary button, code", "gray-2"),
  "bg-subtle-hover": role("Secondary button under a pointer", "gray-3"),
  "bg-subtle-pressed": role("Secondary button held down", "gray-4"),
  // Menus sit lighter than the page in both modes: white in light; in dark between the page and a quiet fill, so a quiet
  // fill (a secondary button, code) still shows on a menu or a dialog.
  "bg-raised": role("Menus, lists and cards that open over the page", "white", { mix: "gray-2", amount: 70, into: "gray-1" }),
  "bg-raised-hover": role("The row under a pointer or the keys, in a menu", "gray-2", "gray-3"),
  "bg-inverse": role("The dark fill: primary button, tooltip, checked box, selected tab", "gray-9"),
  "bg-inverse-hover": role("Primary button under a pointer", { mix: "bg-inverse", amount: 88, into: "bg" }),
  "bg-inverse-pressed": role("Primary button held down", { mix: "bg-inverse", amount: 95, into: "bg" }),
  "bg-selected": role("Selected text, and a focused link or row", "gray-4"),
  "bg-overlay": role("The veil behind a dialog, dark in both modes", "black"),
  // Text
  text: role("Body text and headings", "gray-9"),
  "text-secondary": role("Descriptions and labels", "gray-8"),
  "text-tertiary": role("Counts, times and meta", "gray-7"),
  "text-quaternary": role("Placeholders, markers, inline underlines", "gray-5"),
  "text-inverse": role("Text on the dark fill", "gray-1"),
  // Borders and focus
  border: role("Rules and borders", "gray-3"),
  "border-strong": role("The line a field or select stands on", "gray-6"),
  "border-raised": role("The hairline round a menu, firmer than a rule", "gray-4"),
  focus: role("The edge of a field reached from the keyboard", { mix: "gray-7", amount: 35, into: "gray-6" }),
  "focus-ring": role("Keyboard focus: the thin ring round a control", { mix: "gray-7", amount: 80, into: "transparent" }),
  shadow: role("The soft shadow under a menu", { mix: "black", amount: 8, into: "transparent" }, { mix: "black", amount: 40, into: "transparent" }),
  // Meaning
  error: role("Failed", "red"),
  "error-hover": role("Danger button under a pointer", { mix: "error", amount: HOVER, into: "bg" }),
  "error-pressed": role("Danger button held down", { mix: "error", amount: PRESSED, into: "bg" }),
  warning: role("Warning", "orange"),
  "warning-text": role("Words that warn: the warning hue mixed toward the ink until it reads", { mix: "warning", amount: 72, into: "text" }),
  success: role("Good outcome", "green"),
  // Series: the colors of things that are different from each other (models, routes, teams), never good or bad.
  // The first is the reader's own: yours, or Respan's against the rest. The sixth on are Other, in gray.
  "series-1": role("A chart's first series: yours", "blue"),
  "series-2": role("A chart's second series", "teal"),
  "series-3": role("A chart's third series", "purple"),
  "series-4": role("A chart's fourth series", "pink"),
  "series-5": role("A chart's fifth series; the rest are Other, in gray", "brown"),
};
export type RoleName = keyof typeof roles;

/** Two colors mixed as CSS mixes them in OKLab: straight through, not round the wheel, where orange into a blue page is green. */
function mixed(a: Color, b: Color, k: number, use: string) {
  const at = (v: Color) => [v.c * Math.cos((v.h * Math.PI) / 180), v.c * Math.sin((v.h * Math.PI) / 180)] as const;
  const [ax, ay] = at(a), [bx, by] = at(b);
  const x = ax * k + bx * (1 - k), y = ay * k + by * (1 - k);
  return oklch(a.l * k + b.l * (1 - k), round(Math.hypot(x, y)), Math.round((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, use);
}

/** A role resolved against one palette: its OKLCH for checks and docs, and the CSS that points at the palette. */
function resolve(set: Record<PaletteName, Color>, mode: "light" | "dark", fill?: Color) {
  const out: Record<string, Color> = { ...set };
  const name = (r: string) => `var(--interspan-color-${r})`;
  for (const [key, spec] of Object.entries(roles)) {
    const ref = spec[mode];
    const base = spec.use;
    if (fill && key === "bg-inverse") {
      out[key] = { ...fill, use: base };
      continue;
    }
    if (typeof ref === "string") {
      const to = out[ref] as Color;
      out[key] = { ...to, use: base, css: name(ref), ref };
      continue;
    }
    const a = out[ref.mix] as Color;
    const k = ref.amount / 100;
    const made =
      ref.into === "transparent"
        ? oklch(a.l, a.c, a.h, base, round(k * (a.alpha ?? 1)))
        : (() => {
            const b = out[ref.into] as Color;
            return mixed(a, b, k, base);
          })();
    const into = ref.into === "transparent" ? "transparent" : name(ref.into);
    out[key] = { ...made, css: `color-mix(in oklab, ${name(ref.mix)} ${ref.amount}%, ${into})`, ref: `${ref.mix} ${ref.amount}% into ${ref.into}` };
  }
  return out as Record<PaletteName | RoleName, Color>;
}

export const color = resolve(palette, "light");
// The dark mode changes the palette; the roles keep pointing where they point, but for the few marked above.
export const colorDark = resolve(paletteDark, "dark");

/** Every color as a theme has it, in one mode. */
export const themeColor = (name: ThemeName, mode: "light" | "dark") =>
  resolve({ ...(mode === "light" ? palette : paletteDark), ...themes[name][mode] }, mode, themes[name].fill[mode]);

// Pairs of text and ground that must stay readable. The token build fails if one drops under 4.5 to 1.
export const readable = [
  ["text", "bg"],
  ["text", "bg-subtle"],
  ["text", "bg-selected"],
  ["text", "bg-raised"],
  ["text", "bg-raised-hover"],
  ["text-secondary", "bg-raised"],
  ["text-secondary", "bg"],
  ["text-secondary", "bg-subtle"],
  ["text-tertiary", "bg"],
  ["text-tertiary", "bg-subtle"],
  ["text-tertiary", "bg-raised"],
  ["text-inverse", "bg-inverse"],
  ["text-inverse", "error"],
  ["white", "black"],
  ["white", "update"],
  ["honor-ink", "honor-ground"],
  ["error", "bg"],
  ["success", "bg"],
  ["warning-text", "bg"],
  ["warning-text", "bg-raised"],
] as const satisfies readonly (readonly [keyof typeof color, keyof typeof color])[];

// Marks that must be seen but are not body text: at least 3 to 1.
export const visible = [
  ["warning", "bg"],
  ["border-strong", "bg"],
  ["series-1", "bg"],
  ["series-2", "bg"],
  ["series-3", "bg"],
  ["series-4", "bg"],
  ["series-5", "bg"],
] as const satisfies readonly (readonly [keyof typeof color, keyof typeof color])[];

// Fills that sit on each other and must be told apart: at least 0.015 apart in lightness, in both modes.
export const distinct = [
  ["bg-subtle", "bg"],
  ["bg-subtle", "bg-raised"],
  ["bg-raised-hover", "bg-raised"],
  ["border", "bg-raised"],
  ["bg-subtle-hover", "bg-subtle"],
] as const satisfies readonly (readonly [keyof typeof color, keyof typeof color])[];

/** A color as linear sRGB, each channel 0 to 1. Outside that range the color cannot be shown on an sRGB screen. */
export const toLinearRgb = ({ l, c, h }: { l: number; c: number; h: number }) => {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const cube = (x: number) => x ** 3;
  const L = cube(l + 0.3963377774 * a + 0.2158037573 * b);
  const M = cube(l - 0.1055613458 * a - 0.0638541728 * b);
  const S = cube(l - 0.0894841775 * a - 1.291485548 * b);
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S] as const;
};

/** The nearest sRGB hex, for tools that cannot read OKLCH. */
export const toHex = (color: { l: number; c: number; h: number }) =>
  "#" +
  toLinearRgb(color)
    .map((x) => Math.round(Math.min(1, Math.max(0, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)) * 255).toString(16).padStart(2, "0"))
    .join("");

// Text and the unit are written in rem, never under these pixels, so a reader who sets larger text in the browser gets it.
// One unit sets every space, size and type step. It is 8 on every screen, so a part is the same size everywhere and a
// wider window shows more. A marketing page can choose to grow with the window instead (Page fluid): there the unit runs
// from min to max with the window on a desktop, as the lab does. Values in this file are written at 8.
export const unit = { value: 8, min: 6.4, max: 10, vw: 0.5556, touch: 8 } as const;

// Steps 0.5 1 1.5 2 3 5 8 13 21 of the unit. A token is named by its size at 1440.
export const space = [4, 8, 12, 16, 24, 40, 64, 104, 168] as const;

// [size, line height] at 1440; the line height keeps its ratio. An app or docs page on a desktop sets the larger of
// desktop and touch, fixed, so a desktop never reads smaller than a phone. A fluid page follows the unit, never under
// its floor (nor over its cap, where it has one). Under the desktop width the size is fixed at touch. On a phone body
// and reading take the input's size (phone), so a field's words, a button's, a row's and a paragraph's are one size, as
// a phone's own settings are, and the browser never zooms into a field.
export const font = {
  display: { weight: 500, desktop: [36, 42], floor: 30, touch: 28, tracking: -0.022, use: "Page title" },
  title: { weight: 500, desktop: [26, 34], floor: 23, touch: 22, tracking: -0.016, use: "Statement" },
  heading: { weight: 500, desktop: [19, 25], floor: 18, touch: 18, tracking: -0.012, use: "Section heading" },
  lead: { weight: 400, desktop: [19, 27], floor: 18, touch: 18, tracking: -0.01, use: "Opening line" },
  reading: { weight: 400, desktop: [14, 22.75], floor: 14, touch: 15, phone: 16, tracking: -0.006, use: "Paragraphs of a post or document" },
  body: { weight: 400, desktop: [14, 21], floor: 14, touch: 15, phone: 16, tracking: -0.006, use: "Text" },
  small: { weight: 400, desktop: [11, 16], floor: 11, cap: 12, touch: 12, tracking: -0.006, use: "Contents rail, fine print" },
  label: { weight: 400, desktop: [12, 18], floor: 12, touch: 13, tracking: -0.006, use: "Tables, buttons, notes" },
  overline: { weight: 400, desktop: [11, 16], floor: 11, touch: 12, tracking: 0.1, use: "Capital labels", family: "mono" },
  code: { weight: 400, desktop: [12, 20], floor: 12, touch: 13, tracking: -0.04, use: "Code", family: "mono" },
} as const;

export const fontWeight = { regular: 400, strong: 500, unread: 600 } as const;

// Mono is a choice: Respan Mono, or Roboto Mono with data-mono="roboto" on <html>.
// Both take the same width per character, so switching moves no column and no line break.
export const mono = {
  respan: { name: "Respan Mono", family: '"Respan Mono", ui-monospace, SFMono-Regular, Menlo, monospace' },
  roboto: { name: "Roboto Mono", family: '"Roboto Mono Variable", ui-monospace, SFMono-Regular, Menlo, monospace' },
} as const;
export type MonoName = keyof typeof mono;

// Set --interspan-font-family-sans on body, or on any element around .interspan, to use your own sans.
export const fontFamily = {
  sans: '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  mono: mono.respan.family,
} as const;

// The brand's mark: the brackets every primary button opens around its words. Set both to none for a primary with no mark.
export const mark = { open: '"["', close: '"]"' } as const;

// Everything pressed or typed into shares these two heights, at 1440. Large is never under a finger's height; small
// draws 32 and takes a finger's height for its tap. Both grow with the unit, never with the text around them, so a
// control set in a heading is the same height as one in a table.
export const control = {
  small: { height: 32, padding: 12, font: "label", tap: true },
  large: { height: 44, padding: 24, font: "body", tap: false },
} as const satisfies Record<string, { height: number; padding: (typeof space)[number]; font: string; tap: boolean }>;

// The steps of grouping, from inside a part out: a label stands further from what it names than the lines it names
// stand from each other, and parts stand further from each other than either. Every component reads these, so a label
// over a field, a list, a slider or a bar stands the same, and a page that mixes them keeps one rhythm.
export const gap = {
  item: { value: 8, use: "Between the lines of one list, and from a box to its note: the closest step" },
  label: { value: 12, use: "From a label to what it names: a field's box, a list's first line, a slider, a bar" },
  part: { value: 24, use: "Between the parts of a group: fields, lists, tables, a row of buttons" },
} as const satisfies Record<string, { value: (typeof space)[number]; use: string }>;

export const size = {
  target: { value: 44, use: "Least height a finger presses" },
  line: { value: 1, use: "Every rule and border" },
  outline: { value: 2, use: "A drawn edge: a drop zone, a chart's selection" },
  focus: { value: 2, use: "Width of the focus ring" },
  header: { value: 64, fluid: true, use: "Header height" },
  measure: { value: 440, fluid: true, use: "Longest line of text" },
  "measure-reading": { value: 600, css: "68ch", use: "Longest line of a post or document: 68 characters" },
  logo: { value: 15, use: "Height of the logo in the header" },
  "logo-large": { value: 24, fluid: true, use: "Height of a wordmark logo in the header, with logoSize large: 3 units, as the lab" },
  mark: { value: 12, text: true, use: "A mark drawn in lines: the menu's two lines" },
  inspector: { value: 384, css: "max(384px, min(24rem, 50vw))", use: "Width of a panel docked beside the work: an Inspector. It grows with the reader's text, up to half the window" },
  sidebar: { value: 240, text: true, use: "Width of an app's sidebar, where a Page with header=\"side\" keeps its places" },
  "rail-narrow": { value: 208, use: "Width of a page's narrow rail: its own contents beside the text" },
  box: { value: 16, text: true, use: "A checkbox or radio, and the grid every mark is drawn on. It grows with the reader's text" },
  icon: { value: 16, text: true, use: "A mark in a small button, a menu row or beside a label" },
  "icon-large": { value: 20, text: true, use: "A mark in a large button" },
  "input-phone": { value: 16, text: true, use: "Input text on a phone, so the page does not zoom" },
  "chart-small": { value: 160, use: "Height of a small chart, axes included" },
  "chart-large": { value: 280, use: "Height of a large chart, axes included" },
  spark: { value: 24, use: "Height of a sparkline" },
  stroke: { value: 1.5, use: "A chart's data line" },
  square: { value: 8, css: "round(var(--interspan-unit), 2px)", fluid: true, use: "A mark that is a square: unread, a status, what waits in a menu. Two whole borders on a box of nothing, so it stays square at any zoom" },
  dot: { value: 6, use: "A point marked on a line: the latest value, or the one under the pointer" },
  meter: { value: 4, use: "Thickness of a meter's bar" },
  ink: { value: 4, css: "0.25em", use: "Room under and over words that are cut with an ellipsis, for the tail of a p. The margins take it back, so no line is taller" },
  scrollbar: { value: 2, use: "Thickness of a scrollbar, drawn over the content so it takes no room" },
  "scrollbar-hover": { value: 4, use: "Thickness of a scrollbar under the pointer or being dragged; it changes at once, never grows" },
} as const;

export const radius = { value: 0, use: "Every corner, unless the site chooses round" } as const;

// Round is a choice, not the default: data-shape="round" on <html> (or on any part of a page) rounds what is pressed,
// what floats and the small marks, each by its own amount, so a box inside a box stays concentric.
export const shape = {
  control: { value: 6, use: "A button, field, select or the track of a Segmented or Stepper" },
  surface: { value: 8, use: "What floats: a dialog, menu, tooltip or command" },
  mark: { value: 4, use: "A small mark: a checkbox, badge, slider thumb, day or code chip" },
} as const;
export type ShapeName = "square" | "round";

// Motion. Something moves only because someone did something. Nothing grows or shrinks:
// a thing arrives a short way and fades in, and leaves faster than it came.
export const duration = {
  fast: { value: 150, use: "Color under the pointer" },
  arrive: { value: 200, use: "Something appears" },
  leave: { value: 140, use: "Something goes" },
  spin: { value: 800, use: "One turn of a pending button's ring" },
} as const;

export const ease = {
  arrive: { value: "cubic-bezier(0.2, 0, 0, 1)", use: "Appearing, and anything already in view that moves" },
  leave: { value: "cubic-bezier(0.4, 0, 1, 1)", use: "Going" },
  follow: { value: "cubic-bezier(0, 0, 1, 1)", use: "Something tied to a scroll, which moves exactly as far as the content" },
} as const;

/** How far a thing travels as it arrives. It is zero when the system asks for less motion, so only the fade is left. */
export const travel = { value: 4, use: "Distance of an arrival" } as const;

export const opacity = {
  pressed: { value: 0.64, use: "A press on a touch screen" },
  veil: { value: 0.24, use: "The veil behind a dialog" },
  held: { value: 0.4, use: "What stays in view while its next contents load" },
} as const;

// Window widths where the layout changes, and the width a table needs before its columns follow the column rule.
// CSS cannot read a variable in a query, so these are written out there and the lint checks them against this.
export const breakpoint = { phone: 640, desktop: 1100 } as const;
export const container = { table: 560 } as const;

// A page is four columns at every width.
export const columns = 4;

// Page layout per window width.
// Desktop values follow the unit; tablet and phone values are fixed.
export const layout = {
  desktop: { margin: 64, gutter: 24, section: 104 },
  tablet: { margin: 40, gutter: 24, section: 104 },
  phone: { margin: 24, gutter: 16, section: 64 },
} as const;

export type ColorName = keyof typeof color;
export type ModeName = "light" | "dark";
export type Space = (typeof space)[number];
export type FontName = keyof typeof font;
export type ControlSize = keyof typeof control;
