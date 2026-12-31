import { ball, box, disc, END, ground, sky, stamp, START } from "./pixel-brush";
import { chance, dither, leaf, ramp, rgbOf, step, type Drawing, type Grid, type Ramp, type Rgb } from "./pixel-grid";

// A year on a farm: harvest, blossom, summer nights and snow. Each hangs on a face and has a scene, in colors of its own.

const green = ramp(140, 0.14), moss = ramp(165, 0.08),  rust = ramp(40, 0.16), red = ramp(25, 0.17), wood = ramp(60, 0.075), pink = ramp(355, 0.15), night = ramp(268, 0.11), frost = ramp(230, 0.05), stone = ramp(280, 0.02);
/** Petals stay yellow up to their lightest step. */
const gold: Ramp = [rgbOf(0.3, 0.06, 60), rgbOf(0.45, 0.1, 60), rgbOf(0.62, 0.14, 65), rgbOf(0.75, 0.16, 75), rgbOf(0.85, 0.17, 88), rgbOf(0.91, 0.16, 98), rgbOf(0.95, 0.1, 102)];
const snow: Ramp = [frost[1], frost[3], frost[4], frost[5], rgbOf(0.95, 0.015, 230), rgbOf(0.98, 0.01, 90), rgbOf(0.99, 0, 0)];
const white = rgbOf(0.98, 0.01, 90), glow = rgbOf(0.9, 0.13, 88), warm = rgbOf(0.8, 0.16, 70), ink = rgbOf(0.2, 0.03, 40);

/** A cloud is cut flat at its foot: drawn cell by cell, so what is behind stays. */
export function cloud(grid: Grid, x0: number, y0: number, size: number, light: Rgb, shade: Rgb) {
  const inside = (x: number, y: number) => [[-1.5, 0.2, 0.55], [-0.7, -0.3, 0.8], [0.3, -0.5, 1], [1.2, 0, 0.7], [1.9, 0.3, 0.45]].some(([u = 0, v = 0, r = 0]) => (x / size - u) ** 2 + (y / size - v) ** 2 < r * r);
  for (let y = Math.floor(-1.6 * size); y <= size * 0.5; y++) for (let x = Math.floor(-2.2 * size); x <= 2.5 * size; x++) if (inside(x, y)) grid.set(x0 + x, y0 + y, y > size * 0.2 || !inside(x + 1, y + 2) ? shade : light);
}
export const wrap = (at: number, width: number, spare: number) => (((at % (width + 2 * spare)) + width + 2 * spare) % (width + 2 * spare)) - spare;

function sunflower(grid: Grid, x: number, y: number, size: number, turn: number) {
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * 6.283 + turn;
    leaf(grid, x + Math.cos(angle) * size * 0.72, y + Math.sin(angle) * size * 0.72, angle, size * 0.95, size * 0.24, gold, { dull: false, lit: i % 2 === 0 });
  }
  disc(grid, x, y, size * 0.48, wood[1]);
  for (let v = -size; v <= size; v++) for (let u = -size; u <= size; u++) if (Math.hypot(u, v) < size * 0.42) grid.set(x + u, y + v, (Math.round(u) + Math.round(v)) & 1 ? wood[2] : wood[3]);
}
function pumpkin(grid: Grid, x: number, y: number, size: number) {
  for (const [u, r] of [[-0.62, 0.62], [0.62, 0.62], [0, 0.8]] as const) {
    for (let b = -size; b <= size; b++) for (let a = -size; a <= size; a++) {
      const far = (a / (r * size * 0.8)) ** 2 + (b / (size * 0.78)) ** 2;
      if (far <= 1) grid.set(x + u * size + a, y + b, step(rust, far > 0.72 ? 2 : 4.4 - (a + b) / size, 5));
    }
  }
  box(grid, x - 0.5, y - size * 1.15, 2, size * 0.5, green[2]);
  leaf(grid, x + size * 0.6, y - size * 0.85, 0.2, 5, 1.4, green, { dull: false, lit: true });
}

const harvest: Drawing = (grid, frame) => {
  const sway = Math.sin(frame / 8) * 0.12;
  // A vine up both sides and over the top.
  for (let i = 0; i < 30; i++) {
    const along = i / 29, y = 42 - along * 34;
    for (const side of [0, 1]) {
      const x = (side ? 42.5 : 4.5) + Math.sin(along * 11 + side * 2) * 1.8;
      grid.set(x, y, green[2]); grid.set(x + 1, y, green[1]);
      if (i % 5 === side * 2) leaf(grid, x + (side ? 1.5 : -0.5), y, (side ? 0.5 : 2.6) + sway * (i % 2 ? 2 : -2), 7, 1.8, green, { dull: false, lit: i % 2 === 0 });
      if (i % 5 === 2 + side) leaf(grid, x + (side ? -1.5 : 2), y, (side ? 2.5 : 0.6) - sway, 5, 1.3, green, { dull: false, lit: true });
    }
  }
  for (let i = 0; i < 9; i++) leaf(grid, 6 + i * 4.5, 5 + Math.sin(i * 1.7) * 1.5, (i % 2 ? 0.5 : 2.7) + sway, 7, 1.8, green, { dull: false, lit: i % 3 === 0 });
  sunflower(grid, 8, 7, 7, sway);
  sunflower(grid, 41, 36, 8.5, -sway);
  sunflower(grid, 34, 4.5, 4, sway * 2);
  pumpkin(grid, 9, 40, 6.5);
  pumpkin(grid, 20, 43, 4);
  // A bee on its round.
  const at = frame / 14, x = 24 + Math.cos(at) * 21, y = 18 + Math.sin(at * 2) * 13;
  if (x < START || x > END || y < START) {
    box(grid, x - 1, y, 4, 3, gold[4]); box(grid, x, y, 1, 3, ink); box(grid, x + 2, y, 1, 3, ink);
    box(grid, x, y - (frame % 2 ? 2 : 1), 2, 1, white);
  }
};
const BARN = [
  "......rrrrrr......",
  "....rrRRRRRRrr....",
  "..rrRRRRRRRRRRrr..",
  "rrRRRRRwwwwRRRRRrr",
  "rRRRRRRwkkwRRRRRRr",
  ".RRRRRRwkkwRRRRRR.",
  ".RRRRRRwwwwRRRRRR.",
  ".RdRRdRRRRRRdRRdR.",
  ".RdRRwwwwwwwwRRdR.",
  ".RdRRwDwDDwDwRRdR.",
  ".RdRRwDDwwDDwRRdR.",
  ".RdRRwDDwwDDwRRdR.",
  ".RdRRwDwDDwDwRRdR.",
  ".RdRRwwDDDDwwRRdR.",
];
const field: Drawing = (grid, frame) => {
  const { width, height } = grid, line = height * 0.56;
  sky(grid, [rgbOf(0.68, 0.11, 240), rgbOf(0.76, 0.09, 232), rgbOf(0.84, 0.06, 220), rgbOf(0.93, 0.05, 95)], line);
  const sun = width * 0.9;
  disc(grid, sun, height * 0.2, height * 0.13, rgbOf(0.96, 0.1, 98));
  for (let i = 0; i < width / 45 + 1; i++) cloud(grid, wrap(i * 47 + chance(i, 4) * 20 + frame * (0.12 + 0.05 * (i % 2)), width, 16), height * (0.13 + 0.16 * chance(i, 5)), 3.5 + chance(i, 6) * 3, white, rgbOf(0.87, 0.04, 235));
  ground(grid, (x) => line - 7 - Math.sin(x * 0.05 + 1) * 3.4 - Math.sin(x * 0.021) * 3, (x, y, down) => (down < 1 ? moss[5] : dither(x, y) > 0.6 ? moss[3] : moss[4]));
  ground(grid, (x) => line - 1 - Math.sin(x * 0.035 + 4) * 2.4, (x, y, down) => (down < 1 ? green[5] : step(green, 4.4 - down * 0.12 + dither(x, y) * 0.6)));
  for (let k = 0; k * 170 < width; k++) stamp(grid, BARN, Math.floor(width > 170 ? 110 + k * 170 : width * 0.62), Math.floor(line - 12), (mark) => (mark === "w" ? white : mark === "k" ? ink : mark === "r" ? stone[2] : mark === "D" ? red[2] : mark === "d" ? red[2] : red[3]));
  // Rows of crops that run to a point on the horizon.
  const from = Math.floor(line + 4), middle = width * 0.45;
  for (let y = from; y < height; y++) {
    const near = (y - from + 3) / (height - from + 3);
    for (let x = 0; x < width; x++) {
      const across = (x - middle) / (near * 13 + 1.5), row = across - Math.floor(across);
      const isCrop = row < 0.5, tuft = chance(Math.floor(across), Math.floor(Math.sqrt(near) * 13)) > 0.25;
      grid.set(x, y, isCrop && tuft ? step(green, 2.6 + (row < 0.2 ? 1.6 : 0.4) + dither(x, y) * 0.8, 5) : row < 0.6 ? wood[1] : dither(x, y) > 0.55 ? wood[3] : wood[2]);
      if (isCrop && tuft && near > 0.35 && chance(Math.floor(across), y, 3) > 0.92) grid.set(x, y, rust[4]);
    }
  }
  for (let i = 0; i < width / 13; i++) {
    const x = (i + 0.3 + chance(i, 9) * 0.5) * 13, tall = height * (0.2 + 0.16 * chance(i, 8)), lean = Math.sin(frame / 9 + i) * 1.4;
    if (chance(i, 12) < 0.35) continue;
    for (let j = 0; j < tall; j++) grid.set(x + lean * (j / tall) ** 2, height - j, green[2]);
    leaf(grid, x + 2, height - tall * 0.4, -0.5, 5, 1.2, green, { dull: false, lit: true });
    sunflower(grid, x + lean, height - tall, 4.6 + chance(i, 10) * 1.6, lean * 0.1);
  }
};

function flower(grid: Grid, x: number, y: number, size: number, of: Ramp, turn = 0) {
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * 6.283 + turn - 1.57;
    disc(grid, x + Math.cos(angle) * size, y + Math.sin(angle) * size, size * 0.72, of[i % 2 ? 4 : 5]);
    grid.set(x + Math.cos(angle) * size * 1.4, y + Math.sin(angle) * size * 1.4, of[6]);
  }
  disc(grid, x, y, size * 0.3, of[3]);
  grid.set(x, y, gold[5]);
}
function petals(grid: Grid, frame: number, count: number) {
  for (let i = 0; i < count; i++) {
    const down = (chance(i, 31) + frame * (0.007 + 0.006 * chance(i, 32))) % 1, sway = Math.sin(down * 13 + i);
    const x = wrap(chance(i, 33) * grid.width + frame * 0.3 + sway * 5, grid.width, 4), y = down * (grid.height + 6) - 3;
    grid.set(x, y, pink[5]); grid.set(x + 1, y + (sway > 0 ? 0 : 1), pink[i % 3 ? 4 : 6]);
  }
}
const blossom: Drawing = (grid, frame) => {
  const sway = Math.sin(frame / 10) * 0.5;
  const branch = (x0: number, y0: number, x1: number, y1: number, bend: number, thick: number) => {
    for (let i = 0; i <= 60; i++) {
      const k = i / 60, x = x0 + (x1 - x0) * k + Math.sin(k * 3.14) * bend, y = y0 + (y1 - y0) * k + Math.sin(k * 9) * 0.7;
      const wide = thick * (1 - k * 0.7);
      for (let j = 0; j < wide; j++) { grid.set(x, y + j, wood[j < 1 ? 3 : 1]); if (thick > 2) grid.set(x + 1, y + j, wood[2]); }
    }
  };
  branch(47, 13, 4, 6, 0, 3); branch(44, 10, 43, 40, 2.5, 2.5); branch(3, 45, 30, 43, 0, 2.5); branch(4, 44, 4, 22, -1.5, 2);
  const at = [[43, 9, 2.8], [34, 5, 2.3], [25, 6, 2.6], [16, 4, 2], [8, 8, 2.6], [44, 20, 2.1], [42, 30, 2.6], [44, 39, 1.8], [5, 43, 2.8], [15, 44, 2.1], [24, 42, 2.4], [4, 33, 2], [5, 24, 1.7], [38, 12, 1.6], [30, 2, 1.5]] as const;
  at.forEach(([x, y, size], i) => flower(grid, x + (i % 3 ? 0 : sway), y + (i % 3 ? sway : 0), size, pink, i));
  for (const [x, y, turn] of [[20, 8, 1], [39, 5, -0.6], [45, 25, 0.8], [10, 41, -0.9], [31, 43, 0.4]] as const) leaf(grid, x, y, turn + sway * 0.2, 5, 1.2, green, { dull: false, lit: true });
  petals({ ...grid, set: (x, y, color) => (x < START + 1 || x > END - 2 || y > END - 2 || y < START) && grid.set(x, y, color) }, frame, 9);
};
const orchard: Drawing = (grid, frame) => {
  const { width, height } = grid, line = height * 0.68;
  sky(grid, [rgbOf(0.76, 0.08, 300), rgbOf(0.84, 0.07, 330), rgbOf(0.91, 0.05, 20), rgbOf(0.95, 0.05, 75)], line);
  ground(grid, (x) => line - 12 - Math.abs(Math.sin(x * 0.028 + 0.6)) * 13 - Math.sin(x * 0.4) * 0.6, (x, y, down) => (down < 5 + Math.sin(x * 0.6) * 1.5 ? rgbOf(0.95, 0.02, 320) : rgbOf(0.76, 0.06, 305)));
  ground(grid, (x) => line - 2 - Math.sin(x * 0.05) * 1.6, (x, y, down) => (down < 1 ? green[5] : step(green, 4.7 - down * 0.1 + dither(x, y) * 0.7, 5)));
  // A stream across the grass, and what falls on it.
  for (let x = 0; x < width; x++) {
    const from = height * 0.86 + Math.sin(x * 0.045) * 2.5;
    for (let y = Math.floor(from); y < from + height * 0.09; y++) grid.set(x, y, y - from < 1 ? green[2] : (x + Math.floor(frame / 3) + y * 5) % 17 < 4 ? rgbOf(0.94, 0.03, 220) : rgbOf(0.74, 0.09, 230));
  }
  for (let i = 0; i < width / 34 + 1; i++) {
    const x = i * 36 + 12 + chance(i, 21) * 12, foot = line + 3 + chance(i, 22) * height * 0.08, size = height * (0.15 + 0.05 * chance(i, 23));
    for (let j = 0; j < size * 2.1; j++) box(grid, x - 1.5 + Math.sin(j * 0.25 + i) * 1.1, foot - j, 3.4 - j * 0.05, 1, wood[2]);
    const puffs = [[0, -2.5, 1.15], [-1.1, -1.9, 0.95], [1.1, -2, 1], [-0.5, -3.1, 0.8], [0.7, -2.9, 0.85], [-1.7, -1.6, 0.5], [1.8, -1.7, 0.55]] as const;
    const sway = Math.sin(frame / 12 + i) * 0.6;
    puffs.forEach(([u, v, r]) => disc(grid, x + u * size + sway, foot + v * size + 1.5, r * size * 0.82, pink[3]));
    puffs.forEach(([u, v, r]) => ball(grid, x + u * size + sway, foot + v * size, r * size * 0.78, pink, 3.4, 6));
  }
  petals(grid, frame, width / 3.4);
};

function lantern(grid: Grid, x: number, y: number, isLit: boolean) {
  stamp(grid, ["..kk..", ".kkkk.", "kkkkkk", "kowwok", "kwyywk", "kwyywk", "kowwok", "kkkkkk", ".kkkk."], Math.round(x) - 3, Math.round(y), (mark) => (mark === "k" ? wood[1] : mark === "y" ? white : mark === "w" ? glow : isLit ? glow : warm));
}
function firefly(grid: Grid, x: number, y: number, light: number) {
  if (light < 0.25) return;
  const lime = rgbOf(0.9, 0.17, 115), dim = rgbOf(0.6, 0.13, 120);
  if (light > 0.6) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) grid.set(x + u, y + v, dim);
  grid.set(x, y, light > 0.6 ? lime : dim);
}
const fireflies: Drawing = (grid, frame) => {
  // A beam with ivy on it, and a lantern from each end.
  box(grid, 1, 3, 46, 4, wood[2]); box(grid, 1, 3, 46, 1, wood[4]); box(grid, 1, 6, 46, 1, wood[1]);
  for (let i = 0; i < 6; i++) grid.set(5 + i * 8, 5, wood[1]);
  const sway = Math.sin(frame / 9) * 0.1;
  for (let i = 0; i < 11; i++) leaf(grid, 5 + i * 3.8, 3 + (i % 3) * 2, (i % 2 ? 0.8 : 2.3) + sway, 6, 1.6, i % 3 ? green : moss, { dull: false, lit: i % 3 === 0 });
  [4, 43].forEach((x, side) => {
    const swing = Math.sin(frame / 9 + side) * 1.2, long = side ? 13 : 8;
    for (let j = 0; j < long; j++) grid.set(x + (swing * j) / long, 7 + j, wood[3]);
    lantern(grid, x + swing, 7 + long, Math.floor(frame / 5 + side) % 7 !== 0);
  });
  // Tall grass at the foot.
  for (let x = 1; x < 47; x++) {
    const tall = 3 + chance(x, 5) * 5 + (x < 8 || x > 39 ? 5 : 0);
    for (let j = 0; j < tall; j++) grid.set(x + (j / tall) ** 2 * (Math.sin(frame / 10 + x * 0.3) * 1.5), 46 - j, step(x % 3 ? green : moss, 1.4 + (j / tall) * 2.6));
  }
  for (let i = 0; i < 9; i++) {
    const at = frame / (17 + i) + i * 2.1, x = 24 + Math.cos(at) * (20 + (i % 3)), y = 27 + Math.sin(at * 1.4 + i) * 16;
    if (x < START || x >= END || y > END) firefly(grid, x, y, 0.5 + 0.5 * Math.sin(frame / 5 + i * 2));
  }
};
/** A house with a lit window. `roof` is its roof, or the snow on it. */
function cottage(grid: Grid, x: number, y: number, frame: number, roof: Ramp, smoke: Rgb) {
  for (let i = 0; i < 6; i++) {
    const up = (frame / 40 + i / 6) % 1;
    disc(grid, x + 19 + Math.sin(up * 5 + i) * 2 + up * 5, y - 9 - up * 15, 0.8 + up * 1.7, smoke);
  }
  box(grid, x + 17, y - 8, 4, 8, stone[2]); box(grid, x + 16, y - 9, 6, 2, roof[4]);
  box(grid, x + 2, y + 1, 20, 11, wood[2]);
  for (let j = 2; j < 11; j += 3) box(grid, x + 2, y + j, 20, 1, wood[1]);
  for (let j = 0; j < 8; j++) box(grid, x + 6 - j, y - 6 + j, 12 + j * 2, 1, j > 6 ? roof[1] : roof[j < 1 ? 5 : j % 3 === 0 ? 3 : 4]);
  box(grid, x + 5, y + 4, 5, 5, wood[1]); box(grid, x + 6, y + 5, 3, 3, glow); box(grid, x + 7, y + 5, 1, 3, warm);
  box(grid, x + 14, y + 4, 5, 8, wood[1]); box(grid, x + 15, y + 5, 3, 7, red[2]); grid.set(x + 17, y + 8, glow);
}
function pine(grid: Grid, x: number, foot: number, tall: number, of: Ramp, cap?: Rgb) {
  box(grid, x - 0.5, foot - 2, 2, 3, wood[1]);
  for (let j = 0; j < tall; j++) {
    const tier = (j % (tall / 3)) / (tall / 3), half = (j / tall) * tall * 0.24 + tier * tall * 0.13 + 0.6;
    for (let u = -Math.floor(half); u <= half; u++) grid.set(x + u, foot - 1 - tall + j, cap && tier < 0.38 && u < half * 0.4 ? cap : step(of, u < 0 ? 3 : 2));
  }
}
const summer: Drawing = (grid, frame) => {
  const { width, height } = grid, line = height * 0.72;
  sky(grid, [night[0], night[1], night[1], night[2], rgbOf(0.5, 0.1, 290)], line);
  for (let i = 0; i < width / 2; i++) if (chance(i, 2) < 0.8) grid.set(chance(i, 1) * width, chance(i, 2) * line * 0.8, (frame / 7 + chance(i, 3) * 9) % 5 < 1 ? white : night[4]);
  const x0 = width * (width > 160 ? 0.55 : 0.5), y0 = height * 0.24, r = height * 0.13;
  for (let v = -r * 2; v <= r * 2; v++) for (let u = -r * 2; u <= r * 2; u++) if (Math.hypot(u, v) < r * (1.3 + dither(x0 + u, y0 + v) * 0.6)) grid.set(x0 + u, y0 + v, night[3]);
  disc(grid, x0, y0, r, rgbOf(0.95, 0.05, 95)); disc(grid, x0 + r * 0.3, y0 + r * 0.25, r * 0.2, rgbOf(0.87, 0.06, 90)); disc(grid, x0 - r * 0.35, y0 - r * 0.2, r * 0.14, rgbOf(0.87, 0.06, 90));
  ground(grid, (x) => line - 8 - Math.sin(x * 0.04 + 1) * 5 - Math.sin(x * 0.09) * 2, () => night[2]);
  for (let i = 0; i < width / 9; i++) pine(grid, i * 9 + chance(i, 14) * 6, line - 1, 9 + chance(i, 15) * 9, ramp(200, 0.06));
  ground(grid, (x) => line - Math.sin(x * 0.05 + 2) * 1.5, (x, y, down) => (down < 1 ? moss[3] : step(moss, 2.4 - down * 0.05 + dither(x, y) * 0.5)));
  for (let k = 0; k * 190 < width; k++) {
    const x = Math.floor(width > 190 ? 120 + k * 190 : width * 0.68);
    for (let y = 0; y < 9; y++) for (let u = -y; u < 6 + y; u++) if (dither(x + u, y) > 0.35 + y * 0.06) grid.set(x + 4 + u, line + 3 + y, rgbOf(0.62, 0.1, 85));
    cottage(grid, x, Math.floor(line - 9), frame, rust, night[3]);
  }
  for (let x = 0; x < width; x++) for (let j = 0; j < 2 + chance(x, 17) * 5; j++) grid.set(x + (j > 3 ? Math.sin(frame / 10 + x) : 0), height - j, green[j > 3 ? 3 : 1]);
  for (let i = 0; i < width / 5; i++) firefly(grid, chance(i, 18) * width + Math.sin(frame / 16 + i) * 5, height * (0.52 + 0.44 * chance(i, 19)) + Math.cos(frame / 13 + i * 2) * 3, 0.5 + 0.5 * Math.sin(frame / 5 + i * 2.4));
};

const ROBIN = ["...bbbb..", "..bbbbbb.", ".bbkbbbbb", "oobbbbbbb", ".rrrbbbbb", ".rrrrbbbbb", ".rrrrwbbbbb", "..rrwwwbb.", "...wwww...", "...o.o...."];
function flakes(grid: Grid, frame: number, count: number) {
  for (let i = 0; i < count; i++) {
    const near = chance(i, 26), down = (chance(i, 27) + frame * (0.006 + 0.008 * near)) % 1;
    const x = wrap(chance(i, 28) * grid.width + Math.sin(down * 8 + i) * 4 - frame * 0.15, grid.width, 3), y = down * (grid.height + 4) - 2;
    grid.set(x, y, white);
    if (near > 0.75) { grid.set(x + 1, y, white); grid.set(x, y + 1, frost[5]); grid.set(x + 1, y + 1, white); }
  }
}
const snowfall: Drawing = (grid, frame) => {
  const heap = (x: number, at: number) => Math.sin(x * 0.3 + at) * 1.2 + Math.sin(x * 0.71 + at) * 0.8;
  for (let x = 3; x < 45; x++) {
    const edge = Math.min(x - 2, 45 - x), top = 9 - Math.min(5, edge * 1.1) + heap(x, 0) * 0.6, foot = 9.5 + heap(x, 2) * 0.7 - (edge < 4 ? -1 : 0);
    for (let y = Math.floor(top); y < foot; y++) grid.set(x, y, y - top < 2 ? white : y > foot - 2 ? frost[4] : frost[5]);
    const long = x % 5 === 1 && x > 4 && x < 43 ? 2 + chance(x, 2) * 6 : 0;
    for (let j = 0; j < long; j++) { grid.set(x, foot + j, j > long - 2 ? white : frost[5]); if (j < long * 0.5) grid.set(x + 1, foot + j, frost[4]); }
    if (long > 4 && (frame + x * 3) % 40 < 14) grid.set(x, foot + long + ((frame + x * 3) % 40) * 1.4, frost[5]);
    const low = 47 - Math.min(8, 2 + edge * 0.9) + heap(x, 4) * 0.6 + (x > 9 && x < 38 ? 1.5 : 0);
    for (let y = Math.floor(low); y < 47; y++) grid.set(x, y, y - low < 2 ? white : dither(x, y) > 0.5 ? frost[5] : frost[4]);
  }
  // Holly, and a robin on the snow.
  for (const turn of [0.5, 2.6, 1.6]) leaf(grid, 7 + Math.cos(turn) * 3, 41 + Math.sin(turn) * 2 - 1, turn, 7, 1.9, green, { dull: false, lit: false });
  ball(grid, 6, 40, 1.5, red, 3, 5); ball(grid, 9, 41, 1.5, red, 3, 5); ball(grid, 7, 43, 1.5, red, 3, 5);
  const isUp = frame % 30 < 4;
  stamp(grid, ROBIN, 31, isUp ? -1 : 0, (mark) => (mark === "k" ? ink : mark === "o" ? gold[3] : mark === "r" ? rust[4] : mark === "w" ? white : wood[3]));
  flakes({ ...grid, set: (x, y, color) => (x < START || x >= END) && grid.set(x, y, color) }, frame, 24);
};
const winter: Drawing = (grid, frame) => {
  const { width, height } = grid, line = height * 0.7;
  sky(grid, [rgbOf(0.5, 0.1, 275), rgbOf(0.62, 0.1, 300), rgbOf(0.76, 0.1, 340), rgbOf(0.88, 0.08, 50)], line);
  ground(grid, (x) => line - 14 - Math.abs(((x * 0.7) % 44) - 22) * 0.75 + Math.sin(x) * 0.8, (x, y, down) => (down < 5 + Math.sin(x * 0.8) * 2 ? rgbOf(0.93, 0.03, 330) : (x * 0.7) % 44 > 22 ? rgbOf(0.58, 0.07, 290) : rgbOf(0.66, 0.07, 300)));
  for (let i = 0; i < width / 8; i++) pine(grid, i * 8 + chance(i, 24) * 5, line, 8 + chance(i, 25) * 10, ramp(190, 0.06), frost[5]);
  ground(grid, (x) => line - Math.sin(x * 0.04 + 1) * 2.4, (x, y, down) => (down < 2 ? white : step(frost, 5.6 - down * 0.06 + dither(x, y) * 0.7 - 0.3)));
  for (let k = 0; k * 180 < width; k++) {
    const x = Math.floor(width > 180 ? 115 + k * 180 : width * 0.64), y = Math.floor(line - 7);
    cottage(grid, x, y, frame, snow, rgbOf(0.86, 0.03, 330));
    for (let v = 0; v < 6; v++) for (let u = -v; u < 5 + v; u++) if (dither(x + u, v) > 0.4 + v * 0.07) grid.set(x + 5 + u, y + 13 + v, rgbOf(0.92, 0.08, 85));
    pine(grid, x - 9, line + 8, 20, moss, white);
    if (width > 180) pine(grid, x + 34, line + 10, 24, moss, white);
  }
  flakes(grid, frame, width / 2);
};

export const farmDecorations = { harvest, blossom, fireflies, snowfall };
export const farmScenes = { harvest: field, blossom: orchard, fireflies: summer, snowfall: winter };
