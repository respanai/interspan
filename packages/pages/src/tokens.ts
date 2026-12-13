// Interspan tokens. The one place a value is written.
// scripts/build-tokens.ts turns this file into tokens.css and interspan.tokens.json, the components take their
// types from it, and the docs read their tables from it. Change a value here and all of them follow.
//
// Names say what a thing is for, never what it looks like, except the two at the root of every color:
// paper is the page and ink is what is written on it.

// Colors are written in OKLCH: lightness, chroma, hue. Equal lightness looks equally light to the eye, which hex
// and HSL cannot promise. So the grays share one hue and step in lightness only, and the meaning colors share one
// lightness where they can, so none of them shouts over the others.
type Color = { l: number; c: number; h: number; alpha?: number; use: string; value: string };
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
const MEANING = { error: 28, warning: 55, success: 147 }; // hues
const HOVER = 0.04; // a fill under a pointer moves this far in lightness, toward the text

export const color = {
  paper: oklch(0.991, 0.002, HUE, "Page"),
  wash: oklch(0.961, TINT, HUE, "Quiet fill: secondary button, code"),
  line: oklch(0.921, 0.001, HUE, "Rules and borders"),
  edge: oklch(0.65, TINT, HUE, "The line a field or select stands on"),
  ink: oklch(0.226, TINT, HUE, "Text, primary button"),
  "ink-soft": oklch(0.46, TINT, HUE, "Secondary text"),
  "ink-muted": oklch(0.555, TINT, HUE, "Counts, times and meta"),
  "ink-faint": oklch(0.767, TINT, HUE, "Placeholders, markers, inline underlines"),
  "on-ink": oklch(1, 0, HUE, "Text on ink"),
  "ink-hover": oklch(0.226 + HOVER * 3, TINT, HUE, "Primary button under a pointer"),
  "wash-hover": oklch(0.961 - HOVER, TINT, HUE, "Secondary button under a pointer"),
  "ink-press": oklch(0.226 + HOVER, TINT, HUE, "Primary button held down"),
  "wash-press": oklch(0.961 - HOVER * 2, TINT, HUE, "Secondary button held down"),
  focus: oklch(0.226, 0.004, HUE, "Keyboard focus"),
  select: oklch(0.89, TINT, HUE, "Selected text, and a focused link or row"),
  shade: oklch(0.1, 0, HUE, "The veil behind a dialog, dark in both modes"),
  raised: oklch(1, 0, HUE, "Menus, lists and cards that open over the page"),
  "raised-hover": oklch(0.961, TINT, HUE, "The row under a pointer or the keys, in a menu"),
  "raised-edge": oklch(0.87, TINT, HUE, "The hairline round a menu, firmer than a rule"),
  lift: oklch(0.2, 0, HUE, "The soft shadow under a menu", 0.08),
  media: oklch(0, 0, HUE, "The frame round a video, black in both modes"),
  "on-media": oklch(1, 0, HUE, "Words and marks over a video"),
  "on-media-soft": oklch(1, 0, HUE, "Quieter words over a video: the total time", 0.64),
  "media-scrim": oklch(0, 0, HUE, "The shade under a video's controls", 0.56),
  "media-track": oklch(1, 0, HUE, "The unplayed part of a scrubber, and a control under a pointer", 0.24),
  error: oklch(0.53, 0.17, MEANING.error, "Failed"),
  "error-hover": oklch(0.53 + HOVER, 0.17, MEANING.error, "Danger button under a pointer"),
  "error-press": oklch(0.53 + HOVER / 2, 0.17, MEANING.error, "Danger button held down"),
  // Orange only reads as orange when it is lighter than red or blue. At the shared lightness it turns brown, so it sits higher.
  warning: oklch(0.64, 0.14, MEANING.warning, "Warning"),
  success: oklch(0.53, 0.15, MEANING.success, "Good outcome"),
};

// The dark mode changes these and nothing else.
export const colorDark: Record<keyof typeof color, Color> = {
  paper: oklch(0.14, 0.002, HUE),
  wash: oklch(0.21, TINT, HUE),
  line: oklch(0.28, TINT, HUE),
  edge: oklch(0.5, TINT, HUE),
  ink: oklch(0.98, 0.002, HUE),
  "ink-soft": oklch(0.74, TINT, HUE),
  "ink-muted": oklch(0.61, TINT, HUE),
  "ink-faint": oklch(0.45, TINT, HUE),
  "on-ink": oklch(0.14, 0.002, HUE),
  "ink-hover": oklch(0.98 - HOVER * 3, TINT, HUE),
  "wash-hover": oklch(0.21 + HOVER, TINT, HUE),
  "ink-press": oklch(0.98 - HOVER, TINT, HUE),
  "wash-press": oklch(0.21 + HOVER * 2, TINT, HUE),
  focus: oklch(0.98, 0.002, HUE),
  select: oklch(0.34, TINT, HUE),
  shade: oklch(0, 0, HUE),
  // Over a dark page a menu sits one step lighter: higher is lighter.
  raised: oklch(0.19, TINT, HUE),
  "raised-hover": oklch(0.25, TINT, HUE),
  "raised-edge": oklch(0.32, TINT, HUE),
  lift: oklch(0, 0, HUE, "", 0.4),
  // A video looks the same in both modes.
  media: oklch(0, 0, HUE),
  "on-media": oklch(1, 0, HUE),
  "on-media-soft": oklch(1, 0, HUE, "", 0.64),
  "media-scrim": oklch(0, 0, HUE, "", 0.56),
  "media-track": oklch(1, 0, HUE, "", 0.24),
  error: oklch(0.72, 0.15, MEANING.error),
  "error-hover": oklch(0.72 - HOVER, 0.15, MEANING.error),
  "error-press": oklch(0.72 - HOVER / 2, 0.15, MEANING.error),
  warning: oklch(0.72, 0.15, MEANING.warning),
  success: oklch(0.72, 0.15, MEANING.success),
};

// Pairs of text and ground that must stay readable. The token build fails if one drops under 4.5 to 1.
export const readable = [
  ["ink", "paper"],
  ["ink", "wash"],
  ["ink", "select"],
  ["ink", "raised"],
  ["ink", "raised-hover"],
  ["ink-soft", "raised"],
  ["ink-soft", "paper"],
  ["ink-soft", "wash"],
  ["ink-muted", "paper"],
  ["on-ink", "ink"],
  ["on-ink", "error"],
  ["on-media", "media"],
  ["error", "paper"],
  ["success", "paper"],
] as const satisfies readonly (readonly [keyof typeof color, keyof typeof color])[];

// Marks that must be seen but are not body text: at least 3 to 1.
export const visible = [["warning", "paper"], ["edge", "paper"]] as const satisfies readonly (readonly [keyof typeof color, keyof typeof color])[];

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

// One unit sets every space, size and type step. It is 8 on every screen, so a part is the same size everywhere and a
// wider window shows more. A marketing page can choose to grow with the window instead (Page fluid): there the unit runs
// from min to max with the window on a desktop, as the lab does. Values in this file are written at 8.
export const unit = { value: 8, min: 6.4, max: 10, vw: 0.5556, touch: 8 } as const;

// Steps 0.5 1 1.5 2 3 5 8 13 21 of the unit. A token is named by its size at 1440.
export const space = [4, 8, 12, 16, 24, 40, 64, 104, 168] as const;

// [size, line height] at 1440; the line height keeps its ratio. An app or docs page on a desktop sets the larger of
// desktop and touch, fixed, so a desktop never reads smaller than a phone. A fluid page follows the unit, never under
// its floor (nor over its cap, where it has one). Under the desktop width the size is fixed at touch.
export const font = {
  display: { weight: 500, desktop: [36, 42], floor: 30, touch: 28, tracking: -0.022, use: "Page title" },
  title: { weight: 500, desktop: [26, 34], floor: 23, touch: 22, tracking: -0.016, use: "Statement" },
  heading: { weight: 500, desktop: [19, 25], floor: 18, touch: 18, tracking: -0.012, use: "Section heading" },
  lead: { weight: 400, desktop: [19, 27], floor: 18, touch: 18, tracking: -0.01, use: "Opening line" },
  reading: { weight: 400, desktop: [14, 22.75], floor: 14, touch: 15, tracking: -0.006, use: "Paragraphs of a post or document" },
  body: { weight: 400, desktop: [14, 21], floor: 14, touch: 15, tracking: -0.006, use: "Text" },
  small: { weight: 400, desktop: [11, 16], floor: 11, cap: 12, touch: 12, tracking: -0.006, use: "Contents rail, fine print" },
  label: { weight: 400, desktop: [12, 18], floor: 12, touch: 13, tracking: -0.006, use: "Tables, buttons, notes" },
  overline: { weight: 400, desktop: [11, 16], floor: 11, touch: 12, tracking: 0.1, use: "Capital labels", family: "mono" },
  code: { weight: 400, desktop: [12, 20], floor: 12, touch: 13, tracking: -0.04, use: "Code", family: "mono" },
} as const;

export const fontWeight = { regular: 400, strong: 500 } as const;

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
// draws 32 and takes a finger's height for its tap. Both grow with the unit, and with their label.
export const control = {
  small: { height: 32, padding: 12, font: "label", em: { height: 2.286, padding: 0.857 } },
  large: { height: 44, padding: 24, font: "body", em: null },
} as const satisfies Record<string, { height: number; padding: (typeof space)[number]; font: string; em: { height: number; padding: number } | null }>;

export const size = {
  target: { value: 44, use: "Least height a finger presses" },
  line: { value: 1, use: "Every rule and border" },
  outline: { value: 2, use: "Focus outline" },
  header: { value: 64, fluid: true, use: "Header height" },
  measure: { value: 440, fluid: true, use: "Longest line of text" },
  "measure-reading": { value: 600, css: "68ch", use: "Longest line of a post or document: 68 characters" },
  logo: { value: 15, use: "Height of the logo in the header" },
  "logo-large": { value: 24, fluid: true, use: "Height of a wordmark logo in the header, with logoSize large: 3 units, as the lab" },
  mark: { value: 12, use: "A mark drawn in lines: the menu's two lines" },
  box: { value: 16, use: "A checkbox or radio, and the grid every mark is drawn on. Fixed, so strokes land on whole pixels" },
  icon: { value: 16, use: "A mark in a small button, a menu row or beside a label" },
  "icon-large": { value: 20, use: "A mark in a large button" },
  "input-phone": { value: 16, use: "Input text on a phone, so the page does not zoom" },
  "chart-small": { value: 160, use: "Height of a small chart, axes included" },
  "chart-large": { value: 280, use: "Height of a large chart, axes included" },
  spark: { value: 24, use: "Height of a sparkline" },
  stroke: { value: 1.5, use: "A chart's data line" },
  meter: { value: 4, use: "Thickness of a meter's bar" },
} as const;

export const radius = { value: 0, use: "Every corner" } as const;

// Motion. Something moves only because someone did something. Nothing grows or shrinks:
// a thing arrives a short way and fades in, and leaves faster than it came.
export const duration = {
  fast: { value: 150, use: "Color under the pointer" },
  arrive: { value: 200, use: "Something appears" },
  leave: { value: 140, use: "Something goes" },
} as const;

export const ease = {
  arrive: { value: "cubic-bezier(0.2, 0, 0, 1)", use: "Appearing, and anything already in view that moves" },
  leave: { value: "cubic-bezier(0.4, 0, 1, 1)", use: "Going" },
} as const;

/** How far a thing travels as it arrives. It is zero when the system asks for less motion, so only the fade is left. */
export const travel = { value: 4, use: "Distance of an arrival" } as const;

export const opacity = {
  pressed: { value: 0.64, use: "A press on a touch screen" },
  veil: { value: 0.24, use: "The veil behind a dialog" },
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
