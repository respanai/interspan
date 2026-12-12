// Paper tokens. The one place a value is written.
// scripts/build-tokens.ts turns this file into tokens.css, the components take their types from it,
// and the docs read their tables from it. Change a value here and all three follow.

export const color = {
  paper: { value: "#fcfcfb", use: "Page" },
  ink: { value: "#1c1c1c", use: "Text, filled button" },
  gray: { value: "#74726c", use: "Secondary text" },
  mute: { value: "#b6b3ab", use: "Placeholder, markers" },
  line: { value: "rgb(28 28 28 / 0.1)", use: "Rules" },
  wash: { value: "#f3f2ef", use: "Soft button, code" },
  "ink-hover": { value: "#404040", use: "Filled button under a pointer" },
  "wash-hover": { value: "#e2e1de", use: "Soft button under a pointer" },
  on: { value: "#ffffff", use: "Text on ink" },
  focus: { value: "#4c6ee6", use: "Keyboard focus" },
  bad: { value: "#b3261e", use: "Failed" },
  warn: { value: "#c4620a", use: "Warning" },
  good: { value: "#22863a", use: "Good outcome" },
} as const;

// Steps 0.5 1 2 3 5 8 13 21 of an 8px unit.
export const space = [4, 8, 16, 24, 40, 64, 104, 168] as const;

// size and line in px, tracking in em. desk is 640 and wider, phone is under 640.
export const type = {
  head: { weight: 500, desk: [36, 42], phone: [30, 35], tracking: -0.022, use: "Page title" },
  title: { weight: 500, desk: [26, 34], phone: [23, 30], tracking: -0.016, use: "Statement" },
  sub: { weight: 500, desk: [19, 25], phone: [18, 24], tracking: -0.012, use: "Section heading" },
  lead: { weight: 400, desk: [19, 27], phone: [18, 26], tracking: -0.01, use: "Opening line" },
  body: { weight: 400, desk: [14, 21], phone: [14, 21], tracking: -0.006, use: "Text" },
  label: { weight: 400, desk: [12, 18], phone: [12, 18], tracking: -0.006, use: "Tables, buttons, notes" },
  mono: { weight: 400, desk: [11, 16], phone: [11, 16], tracking: 0.1, use: "Capital labels", mono: true },
  code: { weight: 400, desk: [12, 20], phone: [12, 20], tracking: 0, use: "Code", mono: true },
} as const;

export const weight = { regular: 400, strong: 500 } as const;

export const font = {
  sans: '"Inter Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

export const control = {
  small: { height: 32, pad: 12, type: "label" },
  large: { height: 44, pad: 24, type: "body" },
} as const;

export const size = {
  tap: { value: 44, use: "Least height a finger presses" },
  rule: { value: 1, use: "Every rule and border" },
  radius: { value: 0, use: "Every corner" },
  outline: { value: 2, use: "Focus outline" },
  wordmark: { value: 15, use: "Capital height of the wordmark" },
  bar: { value: 64, use: "Top bar height" },
  measure: { value: 440, use: "Longest line of text" },
} as const;

export const motion = {
  fast: { value: 150, use: "Color" },
  move: { value: 200, use: "Movement" },
} as const;

export const opacity = { pressed: { value: 0.64, use: "A press on a touch screen" } } as const;

// Window widths where the layout changes, and the width a table needs before its columns follow the column rule.
// CSS cannot read a variable in a query, so these are written out there and lint-values checks them against this.
export const breakpoint = { phone: 640, desk: 1100 } as const;
export const container = { table: 560 } as const;

// A page is four columns at every width.
export const columns = 4;

// Page layout per window width.
export const layout = {
  desk: { margin: 64, gutter: 24, section: 104 },
  tablet: { margin: 40, gutter: 24, section: 104 },
  phone: { margin: 16, gutter: 16, section: 64 },
} as const;

export type ColorName = keyof typeof color;
export type Space = (typeof space)[number];
export type TypeName = keyof typeof type;
export type ControlSize = keyof typeof control;
