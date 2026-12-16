// Interspan tokens. The one place a value is written.
// scripts/build-tokens.ts turns this file into tokens.css and interspan.tokens.json, the components take their
// types from it, and the docs read their tables from it. Change a value here and all of them follow.
//
// Names say what a thing is for, never what it looks like.
// Colors are named by role, then variant, then state: bg-subtle-hover is a background, the quiet one, under a pointer.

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
  // Backgrounds
  bg: oklch(0.991, 0.002, HUE, "The page"),
  "bg-subtle": oklch(0.961, TINT, HUE, "Quiet fill: secondary button, code"),
  "bg-subtle-hover": oklch(0.961 - HOVER, TINT, HUE, "Secondary button under a pointer"),
  "bg-subtle-pressed": oklch(0.961 - HOVER * 2, TINT, HUE, "Secondary button held down"),
  "bg-raised": oklch(1, 0, HUE, "Menus, lists and cards that open over the page"),
  "bg-raised-hover": oklch(0.961, TINT, HUE, "The row under a pointer or the keys, in a menu"),
  "bg-inverse": oklch(0.226, TINT, HUE, "The dark fill: primary button, tooltip, checked box, selected tab"),
  "bg-inverse-hover": oklch(0.226 + HOVER * 3, TINT, HUE, "Primary button under a pointer"),
  "bg-inverse-pressed": oklch(0.226 + HOVER, TINT, HUE, "Primary button held down"),
  "bg-selected": oklch(0.89, TINT, HUE, "Selected text, and a focused link or row"),
  "bg-overlay": oklch(0.1, 0, HUE, "The veil behind a dialog, dark in both modes"),
  // Text
  text: oklch(0.226, TINT, HUE, "Body text and headings"),
  "text-secondary": oklch(0.46, TINT, HUE, "Descriptions and labels"),
  "text-tertiary": oklch(0.555, TINT, HUE, "Counts, times and meta"),
  "text-quaternary": oklch(0.767, TINT, HUE, "Placeholders, markers, inline underlines"),
  "text-inverse": oklch(1, 0, HUE, "Text on the dark fill"),
  // Borders
  border: oklch(0.921, 0.001, HUE, "Rules and borders"),
  "border-strong": oklch(0.65, TINT, HUE, "The line a field or select stands on"),
  "border-raised": oklch(0.87, TINT, HUE, "The hairline round a menu, firmer than a rule"),
  focus: oklch(0.708, TINT, HUE, "The edge of a field reached from the keyboard"),
  "focus-ring": oklch(0.708, TINT, HUE, "Keyboard focus: the soft ring round a control", 0.5),
  shadow: oklch(0.2, 0, HUE, "The soft shadow under a menu", 0.08),
  // Video
  "bg-media": oklch(0, 0, HUE, "The frame round a video, black in both modes"),
  "bg-media-overlay": oklch(0, 0, HUE, "The shade under a video's controls", 0.56),
  "bg-media-track": oklch(1, 0, HUE, "The unplayed part of a scrubber, and a control under a pointer", 0.24),
  "text-on-media": oklch(1, 0, HUE, "Words and marks over a video"),
  "text-on-media-secondary": oklch(1, 0, HUE, "Quieter words over a video: the total time", 0.64),
  // Meaning
  error: oklch(0.53, 0.17, MEANING.error, "Failed"),
  "error-hover": oklch(0.53 + HOVER, 0.17, MEANING.error, "Danger button under a pointer"),
  "error-pressed": oklch(0.53 + HOVER / 2, 0.17, MEANING.error, "Danger button held down"),
  // Orange only reads as orange when it is lighter than red or blue. At the shared lightness it turns brown, so it sits higher.
  warning: oklch(0.64, 0.14, MEANING.warning, "Warning"),
  success: oklch(0.53, 0.15, MEANING.success, "Good outcome"),
  // Series: the colors of things that are different from each other (models, routes, teams), never good or bad.
  // The first is the reader's own: yours, or Respan's against the rest. No green, orange or red (those mean an outcome) and no yellow.
  "series-1": oklch(0.579, 0.186, 268, "A chart's first series: yours"),
  "series-2": oklch(0.6, 0.1, 195, "A chart's second series"),
  "series-3": oklch(0.56, 0.15, 305, "A chart's third series"),
  "series-4": oklch(0.62, 0.16, 355, "A chart's fourth series"),
  "series-5": oklch(0.52, 0.07, 60, "A chart's fifth series; the rest are Other, in gray"),
  // Providers: their own colors, for their series. The ones whose color is black or white take the text's.
  "provider-anthropic": oklch(0.672, 0.131, 39, "Anthropic's series"),
  "provider-google": oklch(0.63, 0.18, 260, "Google's series"),
  "provider-mistral": oklch(0.665, 0.214, 38, "Mistral's series"),
  "provider-meta": oklch(0.564, 0.24, 261, "Meta's series"),
  "provider-deepseek": oklch(0.592, 0.22, 270, "DeepSeek's series"),
};

// The dark mode changes these and nothing else.
export const colorDark: Record<keyof typeof color, Color> = {
  // Backgrounds
  bg: oklch(0.14, 0.002, HUE),
  "bg-subtle": oklch(0.21, TINT, HUE),
  "bg-subtle-hover": oklch(0.21 + HOVER, TINT, HUE),
  "bg-subtle-pressed": oklch(0.21 + HOVER * 2, TINT, HUE),
  // Over a dark page a menu sits one step lighter: higher is lighter.
  "bg-raised": oklch(0.19, TINT, HUE),
  "bg-raised-hover": oklch(0.25, TINT, HUE),
  "bg-inverse": oklch(0.98, 0.002, HUE),
  "bg-inverse-hover": oklch(0.98 - HOVER * 3, TINT, HUE),
  "bg-inverse-pressed": oklch(0.98 - HOVER, TINT, HUE),
  "bg-selected": oklch(0.34, TINT, HUE),
  "bg-overlay": oklch(0, 0, HUE),
  // Text
  text: oklch(0.98, 0.002, HUE),
  "text-secondary": oklch(0.74, TINT, HUE),
  "text-tertiary": oklch(0.61, TINT, HUE),
  "text-quaternary": oklch(0.45, TINT, HUE),
  "text-inverse": oklch(0.14, 0.002, HUE),
  // Borders
  border: oklch(0.28, TINT, HUE),
  "border-strong": oklch(0.5, TINT, HUE),
  "border-raised": oklch(0.32, TINT, HUE),
  focus: oklch(0.556, TINT, HUE),
  "focus-ring": oklch(0.556, TINT, HUE, "", 0.5),
  shadow: oklch(0, 0, HUE, "", 0.4),
  // Video
  // A video looks the same in both modes.
  "bg-media": oklch(0, 0, HUE),
  "bg-media-overlay": oklch(0, 0, HUE, "", 0.56),
  "bg-media-track": oklch(1, 0, HUE, "", 0.24),
  "text-on-media": oklch(1, 0, HUE),
  "text-on-media-secondary": oklch(1, 0, HUE, "", 0.64),
  // Meaning
  error: oklch(0.72, 0.15, MEANING.error),
  "error-hover": oklch(0.72 - HOVER, 0.15, MEANING.error),
  "error-pressed": oklch(0.72 - HOVER / 2, 0.15, MEANING.error),
  warning: oklch(0.72, 0.15, MEANING.warning),
  success: oklch(0.72, 0.15, MEANING.success),
  "series-1": oklch(0.7, 0.15, 268),
  "series-2": oklch(0.75, 0.11, 195),
  "series-3": oklch(0.72, 0.14, 305),
  "series-4": oklch(0.75, 0.14, 355),
  "series-5": oklch(0.68, 0.07, 60),
  // A provider's color is its own in both modes, lifted only where it would sink into the dark page.
  "provider-anthropic": oklch(0.672, 0.131, 39),
  "provider-google": oklch(0.68, 0.15, 260),
  "provider-mistral": oklch(0.68, 0.2, 38),
  "provider-meta": oklch(0.64, 0.18, 261),
  "provider-deepseek": oklch(0.66, 0.17, 270),
};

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
  ["text-inverse", "bg-inverse"],
  ["text-inverse", "error"],
  ["text-on-media", "bg-media"],
  ["error", "bg"],
  ["success", "bg"],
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
// draws 32 and takes a finger's height for its tap. Both grow with the unit, never with the text around them, so a
// control set in a heading is the same height as one in a table.
export const control = {
  small: { height: 32, padding: 12, font: "label", tap: true },
  large: { height: 44, padding: 24, font: "body", tap: false },
} as const satisfies Record<string, { height: number; padding: (typeof space)[number]; font: string; tap: boolean }>;

export const size = {
  target: { value: 44, use: "Least height a finger presses" },
  line: { value: 1, use: "Every rule and border" },
  outline: { value: 2, use: "A drawn edge: a drop zone, a chart's selection" },
  focus: { value: 3, use: "Width of the focus ring" },
  header: { value: 64, fluid: true, use: "Header height" },
  measure: { value: 440, fluid: true, use: "Longest line of text" },
  "measure-reading": { value: 600, css: "68ch", use: "Longest line of a post or document: 68 characters" },
  logo: { value: 15, use: "Height of the logo in the header" },
  "logo-large": { value: 24, fluid: true, use: "Height of a wordmark logo in the header, with logoSize large: 3 units, as the lab" },
  mark: { value: 12, use: "A mark drawn in lines: the menu's two lines" },
  inspector: { value: 384, use: "Width of a panel docked beside the work: an Inspector" },
  sidebar: { value: 240, use: "Width of an app's sidebar, where a Page with header=\"side\" keeps its places" },
  "rail-narrow": { value: 208, use: "Width of a page's narrow rail: its own contents beside the text" },
  box: { value: 16, use: "A checkbox or radio, and the grid every mark is drawn on. Fixed, so strokes land on whole pixels" },
  icon: { value: 16, use: "A mark in a small button, a menu row or beside a label" },
  "icon-large": { value: 20, use: "A mark in a large button" },
  "input-phone": { value: 16, use: "Input text on a phone, so the page does not zoom" },
  "chart-small": { value: 160, use: "Height of a small chart, axes included" },
  "chart-large": { value: 280, use: "Height of a large chart, axes included" },
  spark: { value: 24, use: "Height of a sparkline" },
  stroke: { value: 1.5, use: "A chart's data line" },
  dot: { value: 6, use: "A point marked on a line: the latest value, or the one under the pointer" },
  meter: { value: 4, use: "Thickness of a meter's bar" },
  scrollbar: { value: 2, use: "Thickness of a scrollbar, drawn over the content so it takes no room" },
  "scrollbar-hover": { value: 4, use: "Thickness of a scrollbar under the pointer or being dragged; it changes at once, never grows" },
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
  follow: { value: "cubic-bezier(0, 0, 1, 1)", use: "Something tied to a scroll, which moves exactly as far as the content" },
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
