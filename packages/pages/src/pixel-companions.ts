import { ground, sky } from "./pixel-brush";
import { cloud, wrap } from "./pixel-farm";
import { chance, dither, rgbOf, type Drawing, type Grid, type Rgb } from "./pixel-grid";
import { blush, critter, fur, ink, isBlinking, otterFur, pinks, red, rose, sea, Sheet, strawberry, themeScenes, wave, white } from "./theme-scene";

// What goes with each theme on a person: something round their face, and the theme's scene with a place behind it.

/** Ears and paws over the edge of the face, and a tail beside it. */
const cat: Drawing = (grid, frame) => {
  const of = fur.ginger, tail = new Sheet(), sway = wave(frame, 7);
  for (let k = 0; k <= 26; k++) {
    const up = k / 26, x = 42.5 + Math.sin(up * 4.4) * 2 + sway * up * up * 2;
    tail.oval(x, 41 - k, 1.9, 1.9, k > 21 ? of.light : k % 6 > 3 ? of.dark : of.body);
  }
  tail.put(grid, 0, 0, of.edge);
  const twitch = isBlinking(frame, 2) ? 1 : 0;
  for (const side of [0, 1]) {
    const ear = new Sheet(), out = side ? 1 : -1, lean = side ? twitch : 0;
    // The tip is outside its middle, as a cat's ears stand.
    for (let v = 0; v < 10; v++) {
      const from = Math.round(3 - v * 0.42), to = Math.round(5 + v * 0.95);
      for (let u = from; u <= to; u++) ear.dot((u - (v < 4 ? lean : 0) - 6) * -out, v, v > 3 && u > from + 1 && u < to - 1 && v < 9 ? blush : of.body);
    }
    ear.put(grid, side ? 34 : 13, 1, of.edge);
  }
  const brow = new Sheet();
  for (const x of [20, 23, 26]) brow.box(x, 6, 2, x === 23 ? 5 : 4, of.dark);
  brow.put(grid, 0, 0);
  const knead = Math.max(0, wave(frame, 5)) > 0.6 ? 1 : 0;
  for (const [x, up] of [[14, knead], [33, 1 - knead]] as const) {
    new Sheet().oval(0, 0, 3.8, 3, of.light).box(-3, 1, 7, 5, of.light).box(-2, 2, 1, 3, of.dark).box(1, 2, 1, 3, of.dark).put(grid, x, 40 - up, of.edge);
  }
};

/** A big bow, tied at a corner of the face. */
function bigBow(grid: Grid, x: number, y: number, frame: number) {
  const sheet = new Sheet(), puff = wave(frame, 9) * 0.4;
  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++) sheet.box(side * (2 + k * 0.7) - 1, 3 + k, 3, 1, k > 4 ? red.d : red.r);
    sheet.oval(side * 7, -1, 5 + puff, 5 + puff, red.r).oval(side * 4, 0, 3, 3, red.r).oval(side * 7.5, -2.5, 2.2, 1.4, red.l).box(side * 4 - 1, 0, 2, 1, red.d).box(side * 5 - 1, 1, 3, 1, red.d);
  }
  sheet.oval(0, 0, 2.6, 3, red.d).oval(0, 0, 1.7, 2.1, red.r).dot(-1, -1, red.l).put(grid, x, y, rose);
}
/** Lace round the face, a bow on it and strawberries under it. */
const ribbon: Drawing = (grid, frame) => {
  const lace = new Sheet();
  for (let k = 0; k < 8; k++) for (const [x, y] of [[10 + k * 4, 6.5], [10 + k * 4, 40.5], [6.5, 10 + k * 4], [40.5, 10 + k * 4]] as const) lace.oval(x - 0.5, y, 2.4, 2.4, k % 2 ? white : pinks[0]);
  for (const [x, y] of [[7.5, 7.5], [40, 7.5], [7.5, 40], [40, 40]] as const) lace.oval(x, y, 2.6, 2.6, pinks[1]);
  lace.put(grid, 0, 0, pinks[2]);
  for (let y = 9; y < 39; y++) for (let x = 9; x < 39; x++) grid.bytes[(y * grid.width + x) * 4 + 3] = 0;
  bigBow(grid, 36, 8, frame);
  strawberry({ ...grid, height: 55 }, 9, frame, 0);
  for (let k = 0; k < 2; k++) {
    const age = (frame / 55 + k / 2) % 1;
    if (age < 0.92) new Sheet().rows(0, 0, ["rr.rr", "rrrrr", ".rrr.", "..r.."], { r: k % 2 ? red.r : pinks[2] }).put(grid, 41 + Math.round(wave(frame, 8, k * 2) * 1.4), Math.round(38 - age * 18), rose);
  }
};

type Coat = (typeof critter)[keyof typeof critter];
/** A critter's head and shoulders, small enough to stand at a corner. */
function small(sheet: Sheet, of: Coat, isShut: boolean) {
  sheet.oval(0, 5, 5.4, 4, of.body).oval(0, 6, 3, 3, of.light).oval(0, 0, 6.4, 5.4, of.body);
  for (const at of [-3, 3]) sheet.box(at, isShut ? 1 : 0, 1, isShut ? 1 : 2, ink);
  return sheet.box(-5, 2, 1, 1, blush).box(5, 2, 1, 1, blush).box(0, 2, 1, 1, ink);
}
/** Three small ones round the face, in the grass. */
const critters: Drawing = (grid, frame) => {
  const hop = (own: number) => Math.round(Math.max(0, wave(frame, 3, own * 2.1)) * 2);
  const flap = Math.round(wave(frame, 6));
  const leafy = new Sheet().box(0, -8, 1, 4, critter.sprout.dark).oval(-3, -9 + flap, 3, 1.7, rgbOf(0.66, 0.16, 140)).oval(3, -9 - flap, 3, 1.7, rgbOf(0.74, 0.17, 135));
  small(leafy, critter.sprout, isBlinking(frame, 3)).put(grid, 8, 36 - hop(0), critter.sprout.edge);
  const hot = new Sheet(), tall = 3 + (Math.floor(frame / 2) % 3), EAR = ["d....", "db...", "dbb..", "bbbb."];
  for (let k = 0; k < 4; k++) hot.oval(4 + k, 5 - k, 1.2, 1.2, critter.ember.body);
  hot.oval(7, 0, 2, 2.6, rgbOf(0.68, 0.2, 35)).box(6, -tall, 2, tall, rgbOf(0.68, 0.2, 35)).box(6, 0, 2, 2, rgbOf(0.9, 0.15, 95));
  hot.rows(-6, -8, EAR, { d: critter.ember.dark, b: critter.ember.body }).rows(1, -8, EAR, { d: critter.ember.dark, b: critter.ember.body }, true);
  small(hot, critter.ember, isBlinking(frame, 5)).put(grid, 37, 36 - hop(1), critter.ember.edge);
  // The drop looks over the top edge.
  const wet = new Sheet(), of = critter.drop;
  for (let k = 0; k < 5; k++) wet.oval(k * 0.25, -4 - k * 0.7, Math.max(0.6, 3.2 - k * 0.6), 1, of.body);
  wet.oval(-7, 1 + flap, 2, 1.4, of.dark).oval(7, 1 + flap, 2, 1.4, of.dark);
  small(wet, of, isBlinking(frame, 7)).put(grid, 35, 9 - hop(2) / 2, of.edge);
  const blades = [rgbOf(0.5, 0.11, 148), rgbOf(0.64, 0.15, 142), rgbOf(0.76, 0.16, 130)] as const;
  for (let x = 1; x < 47; x++) {
    const up = 3 + Math.round(chance(x, 5) * 4), bend = Math.round(wave(frame, 9, x * 0.4) * 0.8);
    for (let v = 0; v < up; v++) grid.set(x + (v > 2 ? bend : 0), 47 - v, blades[v === up - 1 ? 2 : (x + v) % 3 ? 1 : 0] ?? blades[1]);
  }
};

/** Kelp up both sides, and an otter on its back below. */
const otter: Drawing = (grid, frame) => {
  const kelp = [rgbOf(0.5, 0.1, 140), rgbOf(0.62, 0.12, 130)] as const;
  for (const [x, tall, own] of [[4, 34, 0], [44, 38, 2], [41, 22, 4]] as const) {
    const sheet = new Sheet();
    for (let k = 0; k < tall; k++) {
      const at = x + Math.sin(k / 5 + frame / 11 + own) * (0.4 + k / 26);
      sheet.box(at, 44 - k, 1, 1, kelp[0]);
      if (k % 5 === 2) sheet.oval(at + (k % 2 ? 2 : -2), 43 - k, 1.9, 1.1, kelp[1]);
    }
    sheet.put(grid, 0, 0, rgbOf(0.34, 0.07, 150));
  }
  for (let k = 0; k < 5; k++) {
    const age = (frame / 60 + chance(k, 2)) % 1, x = (k % 2 ? 2 : 42) + chance(k, 3) * 4, y = 40 - age * 40;
    grid.set(x, y, sea[3]); grid.set(x + 1, y, sea[2]); grid.set(x, y + 1, sea[2]); grid.set(x + 1, y + 1, sea[3]);
  }
  const surface = (own: number, x: number) => Math.round(Math.sin(x / 6 + frame / 10 + own) * 1.1);
  const bob = Math.round(wave(frame, 10)), of = otterFur, sheet = new Sheet(), knock = Math.max(0, wave(frame, 3)) > 0.5 ? 1 : 0;
  sheet.oval(33, 1, 4, 1.4, of.dark).oval(28, -2, 2.2, 1.7, of.dark).oval(17, 1, 11, 4, of.body).oval(16, -1, 8, 2, of.light);
  sheet.oval(-5, -6, 1.3, 1.3, of.dark).oval(5, -6, 1.3, 1.3, of.dark).oval(0, -2, 6.9, 5.4, of.body).box(-3, -8, 7, 1, of.body).oval(0, -1, 5.2, 4.2, of.light).oval(0, 1, 3, 2, white);
  for (const at of [-3, 3]) sheet.box(at, isBlinking(frame, 3) ? -2 : -3, 1, isBlinking(frame, 3) ? 1 : 2, ink);
  sheet.box(-1, -1, 3, 1, ink).dot(0, 0, ink).dot(-1, 1, ink).dot(1, 1, ink).dot(-5, 0, blush).dot(5, 0, blush);
  sheet.oval(15, -4 - knock, 3, 2.4, rgbOf(0.8, 0.1, 20)).box(14, -5 - knock, 1, 3, rgbOf(0.64, 0.13, 20)).box(16, -5 - knock, 1, 3, rgbOf(0.64, 0.13, 20)).oval(11, -3, 1.7, 1.3, of.body).oval(19, -3, 1.7, 1.3, of.body);
  sheet.put(grid, 9, 40 + bob, of.edge);
  for (let x = 0; x < 48; x++) for (let y = 43 + surface(0, x); y < 48; y++) grid.set(x, y, y === 43 + surface(0, x) ? sea[3] : (x + y * 5 + Math.floor(frame / 5)) % 17 < 3 ? sea[2] : sea[1]);
};

export const companionDecorations = { cat, ribbon, critters, otter };

const cream = [rgbOf(0.9, 0.045, 75), rgbOf(0.87, 0.055, 72)] as const, frame = rgbOf(0.55, 0.075, 55);
/** A warm room with a window on the evening. */
const room: Drawing = (grid, at, colors) => {
  const { width, height } = grid;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) grid.set(x, y, cream[Math.floor(x / 9) % 2] ?? cream[0]);
  for (let x = 0; x < width; x++) { grid.set(x, height - 9, frame); grid.set(x, height - 10, rgbOf(0.7, 0.08, 62)); }
  const dusk = [rgbOf(0.38, 0.1, 285), rgbOf(0.52, 0.12, 320), rgbOf(0.7, 0.13, 25), rgbOf(0.84, 0.11, 70)];
  for (let k = 0; k * 240 < width; k++) {
    const x0 = Math.round(width >= 200 ? width * 0.33 + k * 240 : width * 0.44), wide = 38, tall = 32, y0 = 6;
    new Sheet().box(-3, -3, wide + 6, tall + 6, rgbOf(0.7, 0.08, 62)).box(-5, tall + 3, wide + 10, 3, rgbOf(0.64, 0.08, 60)).put(grid, x0, y0, frame);
    for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) grid.set(x0 + x, y0 + y, dusk[Math.max(0, Math.min(3, Math.floor((y / tall) * 4 + dither(x, y) - 0.5)))] ?? white);
    new Sheet().oval(0, 0, 4.4, 4.4, rgbOf(0.95, 0.07, 95)).put(grid, x0 + 28, y0 + 9);
    for (let i = 0; i < 8; i++) if (Math.sin(at / 7 + i * 2) > -0.6) grid.set(x0 + 2 + chance(i, 1) * 22, y0 + 2 + chance(i, 2) * 13, white);
    for (let x = 0; x < wide; x++) for (let y = tall - 6 - Math.round(Math.sin(x / 6) * 2 + chance(Math.floor(x / 4), 6) * 3); y < tall; y++) grid.set(x0 + x, y0 + y, rgbOf(0.3, 0.07, 290));
    for (let y = 0; y < tall; y++) { grid.set(x0 + 18, y0 + y, frame); grid.set(x0 + 19, y0 + y, rgbOf(0.7, 0.08, 62)); }
    for (let x = 0; x < wide; x++) grid.set(x0 + x, y0 + 16, frame);
  }
  themeScenes.cat.draw(grid, at, colors);
};
const rolling = (grid: Grid, far: Rgb[], line: number, own: number) => ground(grid, (x) => line - Math.sin(x * 0.04 + own) * 4 - Math.sin(x * 0.017 + own) * 3, (x, y, down) => (down < 1 ? far[0] : dither(x, y) > 0.55 ? far[1] : far[2]) ?? white);
const clouds = (grid: Grid, at: number, shade: Rgb) => {
  for (let i = 0; i < grid.width / 50 + 1; i++) cloud(grid, wrap(i * 53 + chance(i, 4) * 20 + at * (0.1 + 0.05 * (i % 2)), grid.width, 16), grid.height * (0.12 + 0.22 * chance(i, 5)), 3.5 + chance(i, 6) * 3, white, shade);
};
/** Pink hills under a pink sky. */
const meadow: Drawing = (grid, at, colors) => {
  sky(grid, [rgbOf(0.8, 0.09, 350), rgbOf(0.87, 0.065, 358), rgbOf(0.93, 0.04, 15), rgbOf(0.96, 0.04, 70)], grid.height * 0.8);
  clouds(grid, at, rgbOf(0.91, 0.04, 350));
  rolling(grid, [rgbOf(0.9, 0.06, 150), rgbOf(0.84, 0.075, 150), rgbOf(0.82, 0.08, 152)], grid.height * 0.68, 1);
  rolling(grid, [rgbOf(0.86, 0.09, 140), rgbOf(0.79, 0.1, 142), rgbOf(0.77, 0.105, 143)], grid.height * 0.8, 4);
  themeScenes.ribbon.draw(grid, at, colors);
};
/** A morning route through the grass. */
const route: Drawing = (grid, at, colors) => {
  const { width, height } = grid;
  sky(grid, [rgbOf(0.7, 0.11, 240), rgbOf(0.78, 0.09, 230), rgbOf(0.87, 0.06, 215), rgbOf(0.94, 0.05, 110)], height * 0.75);
  clouds(grid, at, rgbOf(0.87, 0.04, 235));
  rolling(grid, [rgbOf(0.72, 0.07, 190), rgbOf(0.66, 0.075, 190), rgbOf(0.64, 0.08, 188)], height * 0.6, 2);
  for (let i = 0; i < width / 9; i++) {
    const x = i * 9 + chance(i, 7) * 6, y = height * 0.72 - chance(i, 8) * 3, big = 5 + chance(i, 9) * 3;
    new Sheet().oval(0, 0, big, big + 1, rgbOf(0.52, 0.1, 155)).oval(-1.5, -2, big * 0.6, big * 0.55, rgbOf(0.6, 0.12, 150)).put(grid, Math.round(x), Math.round(y));
  }
  rolling(grid, [rgbOf(0.8, 0.14, 130), rgbOf(0.71, 0.14, 138), rgbOf(0.69, 0.14, 140)], height * 0.8, 5);
  themeScenes.critters.draw(grid, at, colors);
};
/** A calm bay at sunrise. */
const bay: Drawing = (grid, at, colors) => {
  const { width, height } = grid, line = height - 14, sun = width * 0.42;
  sky(grid, [rgbOf(0.66, 0.1, 245), rgbOf(0.76, 0.08, 230), rgbOf(0.87, 0.06, 60), rgbOf(0.88, 0.1, 65)], height);
  new Sheet().oval(0, 0, 9, 9, rgbOf(0.95, 0.09, 85)).put(grid, Math.round(sun), line - 6);
  clouds(grid, at, rgbOf(0.88, 0.05, 40));
  ground(grid, (x) => line + 3 - (7 + Math.abs(Math.sin(x * 0.03 + 0.6)) * 11 + chance(Math.floor(x / 3), 2) * 2) * Math.min(1, Math.max(0, Math.abs(x - sun) - 14) / 34), (x, y, down) => (down < 1 ? rgbOf(0.68, 0.07, 215) : dither(x, y) > 0.6 ? rgbOf(0.56, 0.075, 225) : rgbOf(0.53, 0.075, 228)));
  themeScenes.otter.draw(grid, at, colors);
};
export const companionScenes = { cat: room, ribbon: meadow, critters: route, otter: bay };
