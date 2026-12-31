import type { AwardTier } from "./pixels";

// What the moving pixel pictures are drawn with (pixel-decorations.ts, pixel-scene.ts). Each is a pure function of a frame
// number, twelve to a second, so a frame is always the same and any one of them can stand still.

export type Rgb = readonly [number, number, number];
/** Seven steps of one hue, from nearly black to nearly white. */
export type Ramp = readonly [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb, Rgb];

/** An oklch color as the bytes a canvas holds. Worked out here: a canvas asked for its own pixels may answer with noise, for privacy. */
export function rgbOf(l: number, c: number, h: number): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180), b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const byte = (x: number) => Math.round(255 * Math.min(1, Math.max(0, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)));
  return [
    byte(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S),
    byte(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S),
    byte(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S),
  ];
}
/** Seven steps of a hue, as strong as `c`. */
export const ramp = (h: number, c: number): Ramp => [
  rgbOf(0.2, c * 0.35, h), rgbOf(0.3, c * 0.55, h), rgbOf(0.42, c * 0.8, h), rgbOf(0.56, c, h),
  rgbOf(0.7, c * 0.85, h), rgbOf(0.86, c * 0.45, h), rgbOf(0.96, c * 0.12, h),
];
const pink = ramp(355, 0.17), purple = ramp(305, 0.17), teal = ramp(195, 0.11), blue = ramp(268, 0.18), brown = ramp(60, 0.075);

/** The colors a picture is drawn in: `main` and two beside it. `dull` is set where all are brown, whose light steps are left out.
 *  With `bands` a decoration is drawn in one after the other, across it. */
export type Palette = { main: Ramp; second: Ramp; third: Ramp; dull: boolean; bands?: Ramp[] };
/** A tier's colors, as an Award's: common brown, rare blue, epic purple with pink and teal, legendary pink, purple and teal in bands. */
export const palettes: Record<AwardTier, Palette> = {
  common: { main: brown, second: brown, third: brown, dull: true },
  rare: { main: blue, second: blue, third: blue, dull: false },
  epic: { main: purple, second: pink, third: teal, dull: false },
  legendary: { main: pink, second: teal, third: purple, dull: false, bands: [pink, purple, teal] },
};

/** Cells to color. Outside its edges nothing is drawn. */
export type Grid = { width: number; height: number; bytes: Uint8ClampedArray; set: (x: number, y: number, color: Rgb) => void };
export function gridOn(image: { width: number; height: number; data: Uint8ClampedArray }): Grid {
  const { width, height, data } = image;
  return {
    width,
    height,
    bytes: data,
    set(x, y, color) {
      const column = Math.floor(x), row = Math.floor(y);
      if (column < 0 || row < 0 || column >= width || row >= height) return;
      const at = (row * width + column) * 4;
      data[at] = color[0];
      data[at + 1] = color[1];
      data[at + 2] = color[2];
      data[at + 3] = 255;
    },
  };
}
export type Drawing = (grid: Grid, frame: number, colors: Palette) => void;

/** A step of a ramp by a number that may fall outside it or between two. */
export const step = (of: Ramp, at: number, most = 6): Rgb => of[Math.max(0, Math.min(most, Math.floor(at)))] ?? of[0];
export function fill(grid: Grid, color: Rgb) {
  for (let y = 0; y < grid.height; y++) for (let x = 0; x < grid.width; x++) grid.set(x, y, color);
}

/** From 0 to 1 by place, so two flat steps mix into one between them. */
const mix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const dither = (x: number, y: number) => mix[(y & 3) * 4 + (x & 3)] ?? 0;

/** A number from 0 to 1, always the same for the same three. */
export function chance(a: number, b = 0, c = 0) {
  let n = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 3, 2147483647 - 19);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Smooth noise from 0 to 1. */
export function noise(x: number, y: number, seed: number) {
  const a = Math.floor(x), b = Math.floor(y);
  const ease = (k: number) => k * k * (3 - 2 * k);
  const between = (p: number, q: number, k: number) => p + (q - p) * k;
  const across = ease(x - a);
  return between(between(chance(a, b, seed), chance(a + 1, b, seed), across), between(chance(a, b + 1, seed), chance(a + 1, b + 1, seed), across), ease(y - b));
}
/** How hot a flame of a height is at a place, 0 or less outside it. */
export function flame(x: number, up: number, height: number, frame: number, seed = 0) {
  const licks = noise(x * 0.16, up * 0.085 - frame * 0.3, seed) * 0.62 + noise(x * 0.37, up * 0.16 - frame * 0.5, seed + 1) * 0.38;
  const reach = 0.55 + 0.75 * noise(x * 0.075, frame * 0.035, seed + 2);
  return 1.25 * (1 - up / (height * reach)) - (1 - licks) * 0.95 * Math.min(1, 0.25 + up / height);
}

/** One leaf with a rib and an edge, on its middle, turned by an angle. */
export function leaf(grid: Grid, x: number, y: number, angle: number, length: number, width: number, of: Ramp, { dull, lit }: { dull: boolean; lit: boolean }) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const rib = (dull ? 4 : 5) + (lit ? 1 : 0);
  const light = (dull ? 3 : 4) + (lit ? 1 : 0);
  for (let v = -length; v <= length; v++) {
    for (let u = -length; u <= length; u++) {
      const along = u * cos + v * sin, across = -u * sin + v * cos;
      const round = 1 - (along / (length * 0.55)) ** 2;
      if (round <= 0) continue;
      const half = width * Math.sqrt(round) * (along < 0 ? 1 : 0.8);
      if (Math.abs(across) > half + 0.7) continue;
      grid.set(x + u, y + v, step(of, Math.abs(across) > half - 0.25 ? 1 : Math.abs(across) < 0.5 ? rib : across < 0 ? light : light - 1));
    }
  }
}
