import { chance, rgbOf, type Drawing, type Grid, type Rgb } from "./pixel-grid";
import type { ThemeName } from "./tokens";

// What stands along the foot of a page in each theme. Nothing is behind it, so it reads on light and dark: every shape has
// its own colors and a dark edge. Each picture fits the width it is given, from a small tile to a whole window.

/** The room a scene asks for, in cells. */
export const SCENE_ROWS = 56;

/** Shapes laid over each other on a sheet of their own, then put on the grid at once with one edge round them all. */
export class Sheet {
  private cells = new Map<number, Rgb>();
  private key = (x: number, y: number) => (Math.floor(y) + 512) * 4096 + Math.floor(x) + 512;
  dot(x: number, y: number, color: Rgb) {
    this.cells.set(this.key(x, y), color);
    return this;
  }
  box(x: number, y: number, width: number, height: number, color: Rgb) {
    for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) this.dot(x + u, y + v, color);
    return this;
  }
  oval(x: number, y: number, across: number, down: number, color: Rgb) {
    for (let v = Math.floor(-down); v <= Math.ceil(down); v++)
      for (let u = Math.floor(-across); u <= Math.ceil(across); u++) if ((u / across) ** 2 + (v / down) ** 2 < 0.97) this.dot(x + u, y + v, color);
    return this;
  }
  /** A picture in letters. A dot is nothing. */
  rows(x: number, y: number, rows: string[], colors: Record<string, Rgb>, isFlipped = false) {
    rows.forEach((row, v) => [...row].forEach((mark, u) => {
      const color = colors[mark];
      if (color) this.dot(x + (isFlipped ? row.length - 1 - u : u), y + v, color);
    }));
    return this;
  }
  put(grid: Grid, x: number, y: number, edge?: Rgb) {
    const set = (u: number, v: number, color: Rgb) => grid.set(x + u, y + v, color);
    const at = (key: number) => [(key % 4096) - 512, Math.floor(key / 4096) - 512] as const;
    if (edge) for (const key of this.cells.keys()) {
      const [u, v] = at(key);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (!this.cells.has(this.key(u + a, v + b))) set(u + a, v + b, edge);
    }
    for (const [key, color] of this.cells) set(...at(key), color);
  }
}

export const white = rgbOf(0.98, 0.008, 80), ink = rgbOf(0.27, 0.03, 40), blush = rgbOf(0.8, 0.11, 15);
/** Closed for a moment now and then. Each has its own time. */
export const isBlinking = (frame: number, own: number) => (frame + own * 17) % 47 < 2;
export const wave = (frame: number, slow: number, own = 0) => Math.sin(frame / slow + own);
/** The row the ground starts on. */
const floorOf = (grid: Grid) => grid.height - 8;

export const fur = {
  ginger: { body: rgbOf(0.76, 0.14, 62), dark: rgbOf(0.62, 0.15, 50), light: rgbOf(0.95, 0.035, 75), edge: rgbOf(0.38, 0.08, 45), eye: ink },
  night: { body: rgbOf(0.4, 0.025, 290), dark: rgbOf(0.33, 0.025, 290), light: rgbOf(0.5, 0.025, 290), edge: rgbOf(0.24, 0.02, 290), eye: rgbOf(0.86, 0.15, 100) },
  cream: { body: rgbOf(0.94, 0.025, 80), dark: rgbOf(0.68, 0.05, 55), light: white, edge: rgbOf(0.45, 0.04, 55), eye: rgbOf(0.6, 0.13, 235) },
};
type Fur = (typeof fur)[keyof typeof fur];
const SMILE = ["..k..", "k.k.k", ".k.k."];
const EAR = ["b.....", "bb....", "bpb...", "bppb..", "bpppbb", "bbbbbb"];

/** A cat's head, 19 across, its middle at x and its chin at y. */
export function catHead(sheet: Sheet, x: number, y: number, of: Fur, isShut: boolean) {
  const marks = { b: of.body, p: blush };
  sheet.rows(x - 9, y - 16, EAR, marks).rows(x + 4, y - 16, EAR, marks, true);
  sheet.oval(x, y - 6, 9.4, 6.6, of.body).oval(x, y - 3, 4.4, 2.8, of.light);
  sheet.box(x, y - 13, 1, 4, of.dark).box(x - 3, y - 12, 1, 3, of.dark).box(x + 3, y - 12, 1, 3, of.dark);
  sheet.box(x - 9, y - 6, 2, 1, of.dark).box(x + 8, y - 6, 2, 1, of.dark);
  for (const at of [-5, 4]) {
    if (isShut) sheet.box(x + at, y - 6, 2, 1, ink);
    else sheet.box(x + at, y - 8, 2, 3, of.eye).dot(x + at, y - 8, white);
  }
  return sheet.box(x - 1, y - 5, 3, 1, rgbOf(0.62, 0.13, 15)).rows(x - 2, y - 4, SMILE, { k: ink });
}
/** Sitting, 34 high, its middle at x. The tail sways beside it. */
function catSitting(grid: Grid, x: number, frame: number, of: Fur) {
  const sheet = new Sheet(), sway = wave(frame, 7) * 3;
  for (let k = 0; k <= 15; k++) {
    const bend = (k / 15) ** 2;
    sheet.oval(8 + k * 0.45 + 3 * Math.sin(k / 5) + sway * bend, -2 - k, 1.7, 1.7, k > 12 ? of.light : k % 5 > 2 ? of.dark : of.body);
  }
  sheet.oval(0, -8, 8.4, 9, of.body).oval(0, -9, 4.2, 6.5, of.light).box(-8, -9, 3, 1, of.dark).box(6, -9, 3, 1, of.dark).box(-8, -6, 3, 1, of.dark).box(6, -6, 3, 1, of.dark);
  sheet.oval(-4, -1, 3.4, 1.8, of.light).oval(4, -1, 3.4, 1.8, of.light);
  catHead(sheet, 0, -15 + (wave(frame, 9) > 0.6 ? 1 : 0), of, isBlinking(frame, 1)).put(grid, x, floorOf(grid) - 1, of.edge);
}
/** Asleep, its paws under it, breathing. */
function catAsleep(grid: Grid, x: number, frame: number, of: Fur) {
  const sheet = new Sheet(), breath = wave(frame, 10) > 0 ? 1 : 0, y = floorOf(grid) - 1;
  sheet.oval(8, -7 - breath * 0.5, 14.5, 7.4 + breath * 0.5, of.body).box(-5, -2, 26, 3, of.body).oval(16, -1, 9, 2, of.dark);
  catHead(sheet, -5, 0, of, true).put(grid, x, y, of.edge);
  for (let k = 0; k < 2; k++) {
    const age = (frame / 40 + k / 2) % 1;
    if (age < 0.85) new Sheet().rows(0, 0, k ? ["zzz", ".z.", "zzz"] : ["zzzz", "..z.", ".z..", "zzzz"], { z: rgbOf(0.68, 0.06, 290) }).put(grid, Math.round(x + 4 + age * 7), Math.round(y - 18 - age * 12));
  }
}
/** Crouched with its back up, a paw out for the ball. */
function catPlaying(grid: Grid, x: number, frame: number, of: Fur) {
  const sheet = new Sheet(), reach = Math.max(0, wave(frame, 4)) * 3, wag = wave(frame, 3) * 2.5;
  for (let k = 0; k <= 11; k++) sheet.oval(-17 - k * 0.3 + (wag * k) / 11, -10 - k, 1.6, 1.6, k > 8 ? of.dark : of.body);
  sheet.oval(-10, -7, 9, 6.6, of.body).oval(-11, -10, 4, 2.6, of.dark).oval(-14, -1, 3.6, 1.8, of.light);
  sheet.box(5, -3 - Math.round(reach), 6, 3, of.light);
  catHead(sheet, 1, -3, of, isBlinking(frame, 2)).put(grid, x, floorOf(grid) - 1, of.edge);
}
function ball(grid: Grid, x: number, frame: number) {
  const body = rgbOf(0.68, 0.14, 25), light = rgbOf(0.8, 0.1, 25), y = floorOf(grid) - 6;
  const roll = Math.round(wave(frame, 8) * 3), sheet = new Sheet().oval(0, 0, 5, 5, body);
  for (let k = -3; k <= 3; k += 2) for (let u = -4; u <= 4; u++) if (u * u + (k + u * 0.5) ** 2 < 18) sheet.dot(u, k + Math.round(u * 0.5) * (roll % 2 ? -1 : 1), light);
  for (let u = 0; u < 16; u++) grid.set(x + roll + 4 + u, y + 5 + (Math.sin(u / 2.4) > 0.3 ? -1 : 0), body);
  sheet.put(grid, x + roll, y, rgbOf(0.42, 0.12, 25));
}
/** A floor of boards. */
function boards(grid: Grid) {
  const top = floorOf(grid), of = [rgbOf(0.48, 0.07, 55), rgbOf(0.7, 0.08, 65), rgbOf(0.64, 0.08, 62)] as const;
  for (let y = top; y < grid.height; y++) for (let x = 0; x < grid.width; x++) {
    const row = Math.floor((y - top) / 4), isGap = (y - top) % 4 === 0 || (x + row * 23) % 46 === 0;
    grid.set(x, y, isGap ? of[0] : of[1 + (chance(Math.floor((x + row * 23) / 46), row) > 0.5 ? 1 : 0)] ?? of[1]);
  }
}
function plant(grid: Grid, x: number, frame: number) {
  const sheet = new Sheet(), leaf = [rgbOf(0.55, 0.11, 145), rgbOf(0.66, 0.13, 140)] as const;
  for (let k = -3; k <= 3; k++) for (let up = 0; up < 20 - Math.abs(k) * 3; up++) {
    const lean = k * 0.09 * up + (k * up * up) / 160 + wave(frame, 14, k) * (up / 16);
    sheet.box(lean, -10 - up, up > 14 - Math.abs(k) * 2 ? 1 : 2, 1, leaf[(k + 4) % 2] ?? leaf[0]);
  }
  sheet.put(grid, x, floorOf(grid) - 1, rgbOf(0.4, 0.08, 148));
  new Sheet().box(-5, -10, 11, 3, rgbOf(0.72, 0.09, 45)).box(-4, -7, 9, 7, rgbOf(0.64, 0.1, 42)).put(grid, x, floorOf(grid) - 1, rgbOf(0.4, 0.08, 42));
}
const cats: Drawing = (grid, frame) => {
  const { width } = grid, isWide = width >= 200;
  boards(grid);
  if (isWide) {
    plant(grid, Math.round(width * 0.07), frame);
    catAsleep(grid, Math.round(width * 0.22), frame, fur.night);
  }
  if (width < 100) {
    catSitting(grid, Math.round(width * 0.42), frame, fur.ginger);
    return ball(grid, Math.round(width * 0.8), frame);
  }
  catSitting(grid, Math.round(width * (isWide ? 0.52 : 0.22)), frame, fur.ginger);
  const last = isWide ? Math.round(width * 0.84) : Math.round(width * 0.74);
  catPlaying(grid, last, frame, fur.cream);
  ball(grid, Math.min(last + 18, width - 8), frame);
};

const BOW = [
  ".rrr.......rrr.",
  "rrrrrr...rrrrrr",
  "rrlrrrdddrrrlrr",
  "rrrrrdrlrdrrrrr",
  "rrrrrdrrrdrrrrr",
  "rrrrrrdddrrrrrr",
  "rrrrr.....rrrrr",
  ".rrr.......rrr.",
];
export const red = { r: rgbOf(0.6, 0.21, 20), l: rgbOf(0.78, 0.13, 15), d: rgbOf(0.46, 0.17, 20) };
const bow = (sheet: Sheet, x: number, y: number) => sheet.rows(x - 7, y - 4, BOW, red);
export const pinks = [rgbOf(0.9, 0.055, 355), rgbOf(0.83, 0.095, 355), rgbOf(0.72, 0.14, 355)] as const;
export const rose = rgbOf(0.45, 0.13, 5);

export function strawberry(grid: Grid, x: number, frame: number, own: number) {
  const sheet = new Sheet(), hop = Math.round(Math.max(0, wave(frame, 4, own * 2)) * 2);
  sheet.oval(0, -9, 7.4, 5.6, red.r).oval(0, -6, 5.6, 5.6, red.r).oval(0, -2, 2.6, 2.6, red.r).oval(-4, -10, 1.4, 1.4, red.l);
  for (const [u, v] of [[0, -9], [4, -9], [-2, -6], [2, -5], [5, -6], [-4, -6], [0, -2]] as const) sheet.dot(u, v, rgbOf(0.92, 0.1, 95));
  sheet.rows(-5, -16, ["....gg.....", "....g......", ".gg.ggg.gg.", "ggggggggggg", "..gg.gg.gg."], { g: rgbOf(0.62, 0.14, 145) });
  sheet.put(grid, x, floorOf(grid) - 1 - hop, rose);
}
function flower(grid: Grid, x: number, frame: number, own: number) {
  const sheet = new Sheet(), up = 9 + Math.round(chance(own, 4) * 6), lean = Math.round(wave(frame, 12, own));
  for (let k = 0; k < up; k++) sheet.dot((lean * k) / up, -k, rgbOf(0.6, 0.12, 145));
  sheet.rows(1, -4, [".gg", "gg."], { g: rgbOf(0.66, 0.13, 145) });
  const petal = own % 2 ? white : pinks[2];
  sheet.oval(lean - 2, -up - 2, 1.5, 1.5, petal).oval(lean + 2, -up - 2, 1.5, 1.5, petal).oval(lean, -up - 4, 1.5, 1.5, petal).oval(lean, -up, 1.5, 1.5, petal).box(lean - 1, -up - 3, 3, 3, rgbOf(0.86, 0.13, 90));
  sheet.put(grid, x, floorOf(grid), rose);
}
/** A cottage with a bow on its roof. */
function cottage(grid: Grid, x: number, frame: number) {
  const sheet = new Sheet(), y = floorOf(grid);
  sheet.box(9, -34, 5, 10, white);
  for (let k = 0; k < 13; k++) sheet.box(-6 - k, -31 + k, 13 + k * 2, 1, k % 4 === 3 ? red.r : pinks[2]);
  sheet.box(-15, -18, 31, 18, white).box(-15, -18, 31, 1, pinks[1]);
  sheet.oval(0, -8, 4.4, 4.4, red.r).box(-4, -8, 9, 8, red.r).dot(2, -5, rgbOf(0.9, 0.12, 95));
  for (const at of [-12, 7]) sheet.box(at, -13, 6, 6, rgbOf(0.87, 0.06, 230)).box(at + 2, -13, 1, 6, white).box(at, -10, 6, 1, white).box(at - 1, -7, 8, 2, pinks[2]);
  bow(sheet, 0, -31).put(grid, x, y, rose);
  for (let k = 0; k < 3; k++) {
    const age = (frame / 50 + k / 3) % 1;
    heart(grid, x + 11 + Math.round(wave(frame, 9, k * 2) * 2 + age * 5), y - 37 - Math.round(age * 9), age);
  }
}
function heart(grid: Grid, x: number, y: number, age: number) {
  if (age > 0.9) return;
  new Sheet().rows(-2, -2, ["rr.rr", "rrrrr", ".rrr.", "..r.."], { r: pinks[2] }).put(grid, x, y);
}
function apple(grid: Grid, x: number, frame: number) {
  const sheet = new Sheet(), leaf = rgbOf(0.7, 0.11, 145), dark = rgbOf(0.62, 0.12, 145);
  sheet.box(-2, -16, 5, 16, rgbOf(0.55, 0.07, 45));
  sheet.oval(-7, -21, 8.5, 7, dark).oval(7, -21, 8.5, 7, dark).oval(0, -26, 10, 8, leaf).oval(-6, -23, 6.5, 5, leaf).oval(7, -23, 6, 5, leaf);
  [[-9, -20], [8, -19], [-2, -29], [5, -26], [-2, -20]].forEach(([u = 0, v = 0], k) => sheet.oval(u, v + (wave(frame, 6, k * 2) > 0.8 ? 1 : 0), 1.8, 1.8, red.r).dot(u - 1, v - 1, red.l));
  sheet.put(grid, x, floorOf(grid), rgbOf(0.38, 0.07, 145));
}
/** A cloth of pink and white checks. */
function gingham(grid: Grid) {
  const top = floorOf(grid);
  for (let y = top; y < grid.height; y++) for (let x = 0; x < grid.width; x++) {
    const on = (Math.floor(x / 4) % 2) + (Math.floor((y - top) / 4) % 2);
    grid.set(x, y, y === top ? pinks[2] : on === 0 ? white : pinks[on - 1] ?? pinks[0]);
  }
}
const ribbons: Drawing = (grid, frame) => {
  const { width } = grid, isWide = width >= 200;
  gingham(grid);
  if (isWide) {
    apple(grid, Math.round(width * 0.1), frame);
    [0.03, 0.18, 0.21, 0.43, 0.49, 0.52, 0.75, 0.78, 0.96].forEach((at, k) => flower(grid, Math.round(width * at), frame, k));
  }
  const isTile = width < 100;
  cottage(grid, Math.round(width * (isTile ? 0.36 : isWide ? 0.66 : 0.62)), frame);
  const at = width * (isTile ? 0.74 : isWide ? 0.3 : 0.16);
  strawberry(grid, Math.round(at), frame, 0);
  if (!isTile) strawberry(grid, Math.round(at + 18), frame, 1);
  if (isWide) {
    const big = new Sheet().rows(0, 0, BOW.flatMap((row) => { const wide = [...row].map((mark) => mark + mark).join(""); return [wide, wide]; }), red);
    big.put(grid, Math.round(width * 0.86), floorOf(grid) - 17, rose);
  }
};

export const critter = {
  sprout: { body: rgbOf(0.8, 0.13, 150), dark: rgbOf(0.64, 0.13, 152), light: rgbOf(0.95, 0.06, 130), edge: rgbOf(0.36, 0.07, 155) },
  ember: { body: rgbOf(0.74, 0.16, 48), dark: rgbOf(0.62, 0.18, 38), light: rgbOf(0.94, 0.07, 85), edge: rgbOf(0.38, 0.1, 35) },
  drop: { body: rgbOf(0.74, 0.11, 235), dark: rgbOf(0.6, 0.13, 245), light: rgbOf(0.95, 0.03, 225), edge: rgbOf(0.35, 0.08, 250) },
};
type Critter = (typeof critter)[keyof typeof critter];
function critterFace(sheet: Sheet, y: number, isShut: boolean) {
  for (const at of [-5, 4]) {
    if (isShut) sheet.box(at, y + 1, 2, 1, ink);
    else sheet.box(at, y - 1, 2, 4, ink).dot(at, y - 1, white);
  }
  return sheet.box(-7, y + 3, 2, 1, blush).box(6, y + 3, 2, 1, blush).box(-1, y + 3, 3, 1, ink).box(0, y + 4, 1, 1, rgbOf(0.65, 0.16, 20));
}
const critterBody = (sheet: Sheet, of: Critter) =>
  sheet.oval(-5, -1, 3.2, 2, of.dark).oval(5, -1, 3.2, 2, of.dark).oval(0, -7, 8.6, 6.8, of.body).oval(0, -5, 5, 4.4, of.light).oval(0, -13, 9.4, 7, of.body);
/** A small round thing with two leaves on its head. */
function sprout(grid: Grid, x: number, y: number, frame: number) {
  const sheet = new Sheet(), of = critter.sprout, flap = Math.round(wave(frame, 6));
  critterBody(sheet, of).box(0, -24, 1, 5, of.dark);
  sheet.oval(-5, -25 + flap, 5, 2.6, rgbOf(0.66, 0.16, 140)).oval(5, -25 - flap, 5, 2.6, rgbOf(0.74, 0.17, 135));
  critterFace(sheet, -13, isBlinking(frame, 3)).put(grid, x, y, of.edge);
}
/** Pointed ears, and a tail that burns. */
function ember(grid: Grid, x: number, y: number, frame: number) {
  const sheet = new Sheet(), of = critter.ember, sway = wave(frame, 5) * 1.5;
  for (let k = 0; k <= 8; k++) sheet.oval(7 + k, -3 - k * 0.8, 1.6, 1.6, of.body);
  const tall = 5 + (Math.floor(frame / 2) % 3);
  sheet.oval(16 + sway * 0.3, -13, 3.6, 4.4, rgbOf(0.68, 0.2, 35)).oval(16 + sway * 0.6, -14 - tall / 2, 2, tall / 1.6, rgbOf(0.68, 0.2, 35)).oval(16, -12, 1.8, 2.6, rgbOf(0.9, 0.15, 95));
  sheet.rows(-9, -25, ["d......", "dd.....", "dbd....", "dbbd...", "bbbbb..", "bbbbbb."], { d: of.dark, b: of.body }).rows(3, -25, ["d......", "dd.....", "dbd....", "dbbd...", "bbbbb..", "bbbbbb."], { d: of.dark, b: of.body }, true);
  critterBody(sheet, of);
  critterFace(sheet, -13, isBlinking(frame, 5)).put(grid, x, y, of.edge);
}
/** A drop of water with fins. */
function drop(grid: Grid, x: number, y: number, frame: number) {
  const sheet = new Sheet(), of = critter.drop, flap = Math.round(wave(frame, 4) * 1.5);
  for (let k = 0; k < 9; k++) sheet.oval(k * 0.25, -19 - k * 0.7, Math.max(0.6, 5 - k * 0.6), 1, of.body);
  sheet.oval(-11, -12 + flap, 3.4, 2.2, of.dark).oval(11, -12 + flap, 3.4, 2.2, of.dark);
  critterBody(sheet, of).oval(-3, -19, 1.6, 1, of.light);
  critterFace(sheet, -13, isBlinking(frame, 7)).put(grid, x, y, of.edge);
}
/** Tall grass, in front of what stands in it or behind. It bends one tuft after the other. */
function grass(grid: Grid, frame: number, tall: number, seed: number, of: readonly [Rgb, Rgb, Rgb]) {
  for (let y = grid.height - 4; y < grid.height; y++) for (let x = 0; x < grid.width; x++) grid.set(x, y, of[0]);
  for (let k = 0; k * 6 < grid.width + 6; k++) {
    const x = k * 6 + Math.floor(chance(k, seed) * 3), up = tall + Math.round(chance(k, seed, 1) * 3), bend = wave(frame, 9, k * 0.5 + seed);
    for (const side of [-2, -1, 0, 1, 2]) for (let v = 0; v < up - Math.abs(side) * 1.5; v++) {
      const at = x + side * (0.6 + v * 0.22) + (bend * v) / up;
      grid.set(at, grid.height - 1 - v, of[v > up - Math.abs(side) * 1.5 - 3 ? 2 : Math.abs(side) === 1 ? 0 : 1] ?? of[0]);
    }
  }
}
const critters: Drawing = (grid, frame) => {
  const { width, height } = grid, isWide = width >= 200;
  grass(grid, frame, 13, 3, [rgbOf(0.5, 0.1, 150), rgbOf(0.54, 0.11, 148), rgbOf(0.6, 0.12, 145)]);
  const hop = (own: number) => height - 6 - Math.round(Math.max(0, wave(frame, 3.2, own * 2.3)) * 5 * (Math.floor(frame / 20 + own) % 3 === 0 ? 1 : 0));
  const places = isWide ? [0.24, 0.54, 0.8] : width >= 100 ? [0.18, 0.48, 0.83] : [0.24, 0.65];
  places.forEach((at, k) => [sprout, ember, drop][k]?.(grid, Math.round(width * at), hop(k), frame));
  grass(grid, frame, 8, 5, [rgbOf(0.58, 0.13, 145), rgbOf(0.66, 0.15, 140), rgbOf(0.76, 0.16, 130)]);
};

export const otterFur = { body: rgbOf(0.52, 0.065, 55), dark: rgbOf(0.42, 0.06, 50), light: rgbOf(0.84, 0.045, 75), edge: rgbOf(0.27, 0.04, 45) };
/** On its back in the water, its head at the start. Its paws are at x + 18, or with `holds` round a shell. */
function otter(grid: Grid, x: number, y: number, frame: number, own: number, isFlipped: boolean, holds: boolean) {
  const sheet = new Sheet(), of = otterFur, side = isFlipped ? -1 : 1;
  const oval = (u: number, v: number, across: number, down: number, color: Rgb) => sheet.oval(u * side, v, across, down, color);
  // Tail and feet at the far end, then the belly, then the head.
  oval(43, 1, 6, 2, of.dark);
  oval(35, -3 + Math.round(wave(frame, 5, own)), 3.4, 2.4, of.dark);
  oval(38, -1 - Math.round(wave(frame, 5, own)), 3.4, 2.4, of.dark);
  oval(22, 1, 15.5, 6, of.body);
  oval(21, -1, 12, 3.4, of.light);
  oval(-6, -10, 2.2, 2.2, of.dark);
  oval(6, -10, 2.2, 2.2, of.dark);
  oval(0, -4, 9.4, 8, of.body);
  oval(0, -3, 7.6, 6, of.light);
  oval(0, -1, 4, 2.8, white);
  const isShut = isBlinking(frame, own + 3);
  for (const at of [-5, 4]) {
    if (isShut) sheet.box(at, -5, 2, 1, ink);
    else sheet.box(at, -7, 2, 3, ink).dot(at, -7, white);
  }
  sheet.box(-2, -4, 5, 2, ink).box(-1, -2, 3, 1, ink).rows(-2, -1, SMILE.slice(1), { k: ink }).box(-7, -3, 2, 1, blush).box(6, -3, 2, 1, blush);
  if (holds) {
    const knock = Math.max(0, wave(frame, 3)) > 0.5 ? 1 : 0;
    oval(18, -6 - knock, 4, 3.2, rgbOf(0.8, 0.1, 20));
    for (const u of [-2, 0, 2]) sheet.box(18 * side + u, -8 - knock, 1, 4, rgbOf(0.64, 0.13, 20));
    oval(13, -4, 2.6, 2, of.body);
    oval(23, -4, 2.6, 2, of.body);
  } else {
    oval(14, -4, 2.6, 2, of.body);
    oval(-11, -2, 4, 2, of.body);
  }
  sheet.put(grid, x, y, of.edge);
}
export const sea = [rgbOf(0.52, 0.09, 230), rgbOf(0.6, 0.1, 225), rgbOf(0.7, 0.09, 218), rgbOf(0.88, 0.05, 210)] as const;
function water(grid: Grid, frame: number, top: number, layer: number) {
  for (let x = 0; x < grid.width; x++) {
    const at = top + Math.round(Math.sin(x / 11 + frame / 11 + layer * 2) * 1.3 + Math.sin(x / 5 - frame / 15 + layer) * 0.7);
    for (let y = at; y < grid.height; y++) {
      const isGlint = (x + (y % 6 === 0 ? 0 : 13) + Math.floor(frame / 6)) % 29 < 4 && y % 3 === 0 && y > at + 2;
      grid.set(x, y, y === at ? sea[3] : isGlint ? sea[2] : layer ? sea[1] : sea[0]);
    }
  }
}
/** Rocks at the water's edge, with a starfish. */
function rocks(grid: Grid, x: number, isFlipped: boolean) {
  const sheet = new Sheet(), side = isFlipped ? -1 : 1, of = [rgbOf(0.56, 0.02, 250), rgbOf(0.66, 0.02, 245), rgbOf(0.76, 0.02, 240)] as const;
  sheet.oval(14 * side, 0, 11, 9, of[0]).oval(12 * side, -4, 7, 4, of[1]).oval(0, 0, 14, 19, of[1]).oval(-3, -9, 8, 8, of[2]).oval(5, -3, 6, 9, of[0]);
  sheet.rows(-7, -14, ["...s...", "...s...", "sssssss", ".sslss.", "..sss..", ".ss.ss.", ".s...s."], { s: rgbOf(0.72, 0.15, 40), l: rgbOf(0.85, 0.1, 60) });
  sheet.put(grid, x, grid.height - 12, rgbOf(0.34, 0.03, 250));
}
const otters: Drawing = (grid, frame) => {
  const { width, height } = grid, isWide = width >= 200, top = height - 15;
  const bob = (own: number) => top + Math.round(wave(frame, 10, own) * 1.4);
  if (isWide) {
    rocks(grid, Math.round(width * 0.05), false);
    rocks(grid, Math.round(width * 0.94), true);
  }
  water(grid, frame, top, 0);
  if (isWide) {
    // Two that hold paws, so they don't drift apart.
    const middle = Math.round(width * 0.66);
    otter(grid, middle - 13, bob(0), frame, 0, true, false);
    otter(grid, middle + 13, bob(0), frame, 1, false, false);
    otter(grid, Math.round(width * 0.24), bob(2), frame, 2, false, true);
  } else otter(grid, Math.round(width / 2 - 17), bob(0), frame, 2, false, true);
  water(grid, frame, top + 6, 1);
};

/** Each theme's scene, and the frame it rests on. */
export const themeScenes: Record<ThemeName, { draw: Drawing; still: number }> = {
  cat: { draw: cats, still: 20 },
  ribbon: { draw: ribbons, still: 20 },
  critters: { draw: critters, still: 26 },
  otter: { draw: otters, still: 20 },
};
