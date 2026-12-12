// Paper tokens. The one place a value is written.
// scripts/build-tokens.ts turns this file into tokens.css and paper.tokens.json, the components take their
// types from it, and the docs read their tables from it. Change a value here and all of them follow.
//
// Names say what a thing is for, never what it looks like, except the two the system is named after:
// paper is the page and ink is what is written on it.

export const color = {
  paper: { value: "#fcfcfb", use: "Page" },
  wash: { value: "#f3f2ef", use: "Quiet fill: secondary button, code" },
  line: { value: "rgb(28 28 28 / 0.1)", use: "Rules and borders" },
  ink: { value: "#1c1c1c", use: "Text, primary button" },
  "ink-soft": { value: "#74726c", use: "Secondary text" },
  "ink-faint": { value: "#b6b3ab", use: "Placeholders, markers, inline underlines" },
  "on-ink": { value: "#ffffff", use: "Text on ink" },
  "ink-hover": { value: "#404040", use: "Primary button under a pointer" },
  "wash-hover": { value: "#e2e1de", use: "Secondary button under a pointer" },
  focus: { value: "#4c6ee6", use: "Keyboard focus" },
  error: { value: "#b3261e", use: "Failed" },
  warning: { value: "#c4620a", use: "Warning" },
  success: { value: "#22863a", use: "Good outcome" },
} as const;

// The dark theme changes these and nothing else. Research and company pages are light; gateway and platform pages are dark.
export const colorDark = {
  paper: "oklch(0.12 0 0)",
  wash: "#1e1e23",
  line: "#2e2e33",
  ink: "oklch(0.98 0 0)",
  "ink-soft": "oklch(0.74 0 0)",
  "ink-faint": "oklch(0.45 0 0)",
  "on-ink": "oklch(0.12 0 0)",
  "ink-hover": "oklch(0.86 0 0)",
  "wash-hover": "#2a2a30",
  focus: "#7d97f0",
  error: "#f0685f",
  warning: "#e8853a",
  success: "#4fb86a",
} as const satisfies Record<keyof typeof color, string>;

// Steps 0.5 1 2 3 5 8 13 21 of an 8px unit. A token is named by its size.
export const space = [4, 8, 16, 24, 40, 64, 104, 168] as const;

// [size, line height] in px, tracking in em. Phone sizes apply under breakpoint.phone.
export const font = {
  display: { weight: 500, desktop: [36, 42], phone: [30, 35], tracking: -0.022, use: "Page title" },
  title: { weight: 500, desktop: [26, 34], phone: [23, 30], tracking: -0.016, use: "Statement" },
  heading: { weight: 500, desktop: [19, 25], phone: [18, 24], tracking: -0.012, use: "Section heading" },
  lead: { weight: 400, desktop: [19, 27], phone: [18, 26], tracking: -0.01, use: "Opening line" },
  body: { weight: 400, desktop: [14, 21], phone: [14, 21], tracking: -0.006, use: "Text" },
  label: { weight: 400, desktop: [12, 18], phone: [12, 18], tracking: -0.006, use: "Tables, buttons, notes" },
  overline: { weight: 400, desktop: [11, 16], phone: [11, 16], tracking: 0.1, use: "Capital labels", family: "mono" },
  code: { weight: 400, desktop: [12, 20], phone: [12, 20], tracking: 0, use: "Code", family: "mono" },
} as const;

export const fontWeight = { regular: 400, strong: 500 } as const;

export const fontFamily = {
  sans: '"Inter Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

// Everything pressed or typed into shares these two heights.
export const control = {
  small: { height: 32, padding: 12, font: "label" },
  large: { height: 44, padding: 16, font: "body" },
} as const;

export const size = {
  target: { value: 44, use: "Least height a finger presses" },
  line: { value: 1, use: "Every rule and border" },
  outline: { value: 2, use: "Focus outline" },
  header: { value: 64, use: "Header height" },
  measure: { value: 440, use: "Longest line of text" },
  wordmark: { value: 15, use: "Capital height of the wordmark" },
} as const;

export const radius = { value: 0, use: "Every corner" } as const;

export const duration = {
  fast: { value: 150, use: "Color" },
  slow: { value: 200, use: "Movement" },
} as const;

export const opacity = { pressed: { value: 0.64, use: "A press on a touch screen" } } as const;

// Window widths where the layout changes, and the width a table needs before its columns follow the column rule.
// CSS cannot read a variable in a query, so these are written out there and the lint checks them against this.
export const breakpoint = { phone: 640, desktop: 1100 } as const;
export const container = { table: 560 } as const;

// A page is four columns at every width.
export const columns = 4;

// Page layout per window width.
export const layout = {
  desktop: { margin: 64, gutter: 24, section: 104 },
  tablet: { margin: 40, gutter: 24, section: 104 },
  phone: { margin: 16, gutter: 16, section: 64 },
} as const;

export type ColorName = keyof typeof color;
export type ThemeName = "light" | "dark";
export type Space = (typeof space)[number];
export type FontName = keyof typeof font;
export type ControlSize = keyof typeof control;
