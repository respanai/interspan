import { box, disc, ground, sky, sparkle } from "./pixel-brush";
import { chance, dither, noise, ramp, rgbOf, type Drawing, type Grid, type Rgb } from "./pixel-grid";

// A day: sun and moon take turns over the hills round the face, and a sunrise over a valley. In colors of its own.

const white = rgbOf(0.98, 0.01, 90), cream = rgbOf(0.95, 0.09, 95), sunny = rgbOf(0.87, 0.16, 85), amber = rgbOf(0.76, 0.17, 65);
const silver = rgbOf(0.86, 0.03, 265), crater = rgbOf(0.72, 0.045, 270), mist = rgbOf(0.82, 0.045, 235), ink = rgbOf(0.36, 0.07, 290);
const grass = ramp(140, 0.14), gold = ramp(80, 0.14);

/** A cloud of three puffs on a flat foot, lit from above. */
function cloud(grid: Grid, x: number, y: number, size: number, light: Rgb, shade: Rgb) {
  for (const [u, v, r] of [[-1.5, 0.2, 0.9], [0, -0.35, 1.25], [1.5, 0.15, 1]] as const) disc(grid, x + u * size, y + v * size, r * size, light);
  box(grid, x - 2.3 * size, y + 0.6 * size, Math.round(4.7 * size), Math.max(1, Math.round(0.5 * size)), shade);
}

/** Frames from one sunrise to the next. */
const LAP = 168;
const daylight: Drawing = (whole, frame) => {
  // What is down stays behind the hills, and nothing of it shows under them.
  const grid: Grid = { ...whole, set: (x, y, color) => y < 43 && whole.set(x, y, color) };
  const turn = (frame / LAP) * 2 * Math.PI - Math.PI * 0.9;
  const at = (angle: number): [number, number] => [23.5 + Math.cos(angle) * 18.5, 25 + Math.sin(angle) * 18.5];
  const [x, y] = at(turn), [u, v] = at(turn + Math.PI);
  // Stars beside the moon, one after the other.
  for (const [i, off] of [-0.55, 0.5, 0.95].entries()) {
    const [a, b] = at(turn + Math.PI + off);
    if (b < 30) sparkle(grid, Math.round(a), Math.round(b) - 1, ((frame >> 2) + i * 2) % 6 < 3 ? 1 : 0, gold);
  }
  for (let i = 0; i < 8; i++) {
    const ray = (i * Math.PI) / 4 + frame / 30, far = (frame >> 2) % 2 === i % 2 ? 7.4 : 6.6;
    for (let k = 5.8; k <= far; k += 0.5) grid.set(x + Math.cos(ray) * k + 0.5, y + Math.sin(ray) * k + 0.5, amber);
  }
  disc(grid, x, y, 4.6, amber); disc(grid, x, y, 3.8, sunny); disc(grid, x - 1, y - 1, 1.8, cream);
  disc(grid, u, v, 4.2, silver); disc(grid, u + 1.6, v + 1, 1, crater); disc(grid, u - 1.4, v - 0.8, 0.8, crater); disc(grid, u - 0.4, v + 2.2, 0.6, crater);
  cloud(grid, 6 + Math.sin(frame / 26) * 1.5, 16, 1.7, white, mist);
  // Hills along the foot, in front of whichever is down.
  for (let a = 3; a < 45; a++) {
    const top = 41.5 - 2.2 * Math.sin(a * 0.24 + 0.6) - Math.abs(a - 23.5) * 0.08, foot = 47 - Math.max(0, Math.abs(a - 23.5) - 16) * 0.8;
    for (let b = Math.floor(top); b < foot; b++) whole.set(a, b, b - top < 1 ? grass[5] : b - top < 2.5 + dither(a, b) ? grass[4] : grass[3]);
  }
};

const valley: Drawing = (grid, frame) => {
  const { width, height } = grid, x0 = width * 0.64, y0 = height * (0.5 + 0.03 * Math.sin(frame / 40)), size = height * 0.17;
  sky(grid, [rgbOf(0.66, 0.1, 255), rgbOf(0.76, 0.08, 280), rgbOf(0.83, 0.09, 350), rgbOf(0.87, 0.1, 50), rgbOf(0.93, 0.1, 85)], height * 0.8);
  // Light in wedges that turn slowly with the sun.
  for (let y = 0; y < height * 0.8; y++) for (let x = 0; x < width; x++) {
    const far = Math.hypot(x - x0, y - y0), ray = Math.sin(Math.atan2(y - y0, x - x0) * 12 + frame / 50);
    if (far < height * 1.1 && ray > 0.25 && dither(x, y) > 0.35 + far / height / 1.6) grid.set(x, y, cream);
  }
  disc(grid, x0, y0, size * 1.22, rgbOf(0.91, 0.12, 80)); disc(grid, x0, y0, size, rgbOf(0.95, 0.13, 92)); disc(grid, x0 - size * 0.2, y0 - size * 0.2, size * 0.6, rgbOf(0.98, 0.07, 98));
  for (let i = 0; i < Math.max(3, width / 50); i++) {
    const lap = width + 40, x = ((chance(i, 1) * lap + frame * (0.05 + 0.05 * chance(i, 2))) % lap) - 20;
    cloud(grid, x, height * (0.14 + 0.24 * chance(i, 3)), 2 + 2 * chance(i, 4), rgbOf(0.97, 0.025, 60), rgbOf(0.87, 0.07, 20));
  }
  // Birds, two strokes each, that beat in turn.
  for (let i = 0; i < 5; i++) {
    const lap = width + 30, x = Math.floor((width * 0.3 + i * 7 + frame * 0.35) % lap) - 10, y = Math.floor(height * 0.26 + Math.abs(i - 2) * 3), up = ((frame >> 2) + i) % 3 ? -1 : 1;
    grid.set(x, y, ink);
    for (const k of [1, 2]) { grid.set(x - k, y + (k === 2 ? 0 : up), ink); grid.set(x + k, y + (k === 2 ? 0 : up), ink); }
  }
  ground(grid, (x) => height * (0.66 - 0.2 * noise(x * 0.03, 1, 11) - 0.03 * noise(x * 0.14, 1, 2)), (_x, _y, down) => (down < 1 ? rgbOf(0.78, 0.09, 25) : rgbOf(0.66, 0.09, 325)));
  ground(grid, (x) => height * (0.76 - 0.16 * noise(x * 0.04 + 5, 1, 6)), (x, y, down) => (down < 1 ? rgbOf(0.8, 0.12, 110) : down < 4 + dither(x, y) * 3 ? rgbOf(0.64, 0.1, 160) : rgbOf(0.55, 0.09, 175)));
  ground(grid, (x) => height * (0.9 - 0.14 * noise(x * 0.045 + 20, 1, 8)), (x, y, down) => (down < 1 ? rgbOf(0.86, 0.15, 115) : down < 3 + dither(x, y) * 3 ? grass[4] : noise(x * 0.3, y * 0.5, 4) > 0.72 ? grass[4] : grass[3]));
  // A river takes the light of the sun down to the edge.
  for (let y = Math.floor(height * 0.8); y < height; y++) {
    const down = (y - height * 0.8) / (height * 0.2), x = x0 - down * height * 0.25 + Math.sin(down * 5) * height * 0.05, half = 1 + down * height * 0.1;
    for (let k = -half; k <= half; k++) grid.set(x + k, y, noise((x + k) * 0.2, y * 0.9 - frame * 0.06, 3) > 0.55 ? cream : Math.abs(k) > half - 1 ? rgbOf(0.6, 0.09, 220) : rgbOf(0.78, 0.09, 215));
  }
};

export const dayDecorations = { daylight };
export const dayScenes = { daylight: valley };
