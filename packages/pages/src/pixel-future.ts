import { box, disc, END, isOutside, rim, sky, sparkle, stamp, START } from "./pixel-brush";
import { chance, dither, noise, ramp, rgbOf, step, type Drawing, type Grid, type Ramp, type Rgb } from "./pixel-grid";

// What is ahead: a neon road, a city at night, a planet with rings and code that falls. In colors of their own.

const magenta = ramp(340, 0.24), cyan = ramp(205, 0.13), violet = ramp(295, 0.19), orange = ramp(55, 0.17), lime = ramp(148, 0.2), steel = ramp(270, 0.03);
const white = rgbOf(0.98, 0.01, 200), black = rgbOf(0.12, 0.03, 285);

/** A lit tube along a line round the face, `out` cells from it, with its corners cut. */
function tube(grid: Grid, out: number, of: Ramp, isLit: (at: number) => boolean, shine: number) {
  const low = START - 1 - out, high = END + out, side = high - low;
  for (let i = 0; i < side * 4; i++) {
    const k = i % side, on = Math.floor(i / side), cut = 4;
    if (k < cut || k > side - cut) continue;
    const [x, y] = on === 0 ? [low + k, low] : on === 1 ? [high, low + k] : on === 2 ? [high - k, high] : [low, high - k];
    if (!isLit(i / (side * 4))) { grid.set(x, y, of[1]); continue; }
    const near = Math.abs(((i / (side * 4) - shine + 1.5) % 1) - 0.5);
    grid.set(x, y, near < 0.05 ? white : of[near < 0.12 ? 5 : 4]);
    const [a, b] = on % 2 ? [1, 0] : [0, 1];
    for (const far of [-1, 1]) grid.set(x + a * far, y + b * far, of[2]);
  }
  for (const [x, y, a, b] of [[low, low + 4, 1, -1], [high - 4, low, 1, 1], [low, high - 4, 1, 1], [high - 4, high, 1, -1]] as const) for (let j = 0; j <= 4; j++) grid.set(x + a * j, y + b * j, of[4]);
}
const neon: Drawing = (grid, frame) => {
  const isOut = frame % 53 < 2;
  tube(grid, 4, magenta, (at) => !(isOut && at < 0.25), (frame / 34) % 1);
  tube(grid, 1, cyan, () => true, 1 - ((frame / 34) % 1));
  // A palm and a low sun, as signs have.
  const PALM = ["..gg.ggg..", ".gggGgggg.", "gg.gGGg.gg", "g.gg.Ggg.g", ".gg..t.gg.", ".g...t..g.", "....tt....", "....t.....", "....t.....", "...tt.....", "...t......", "..ttt....."];
  stamp(grid, PALM, 0, 35, (mark) => (mark === "g" ? lime[4] : mark === "G" ? lime[5] : magenta[5]));
  for (let v = -6; v <= 6; v++) for (let u = -6; u <= 6; u++) if (u * u + v * v < 38 && !(v > 0 && (v + (frame >> 3)) % 3 === 0)) grid.set(40 + u, 8 + v, step(orange, v < -2 ? 5 : v < 2 ? 4 : 3));
};
const road: Drawing = (grid, frame) => {
  const { width, height } = grid, line = Math.floor(height * 0.6), middle = width * 0.6;
  sky(grid, [rgbOf(0.16, 0.08, 285), rgbOf(0.24, 0.13, 295), rgbOf(0.38, 0.19, 315), rgbOf(0.58, 0.22, 345)], line);
  for (let i = 0; i < width / 3; i++) grid.set(chance(i, 1) * width, chance(i, 2) * line * 0.7, (frame / 6 + chance(i, 3) * 9) % 5 < 1 ? white : violet[4]);
  const r = height * 0.36, y0 = line - r * 0.45;
  for (let v = -Math.ceil(r); v <= r; v++) {
    const down = (v / r + 1) / 2;
    if (y0 + v >= line) break;
    if (down > 0.42 && (v + frame / 8 + 100) % 5 < 1 + (down - 0.42) * 4) continue;
    for (let u = -Math.ceil(r); u <= r; u++) if (u * u + v * v < r * r) grid.set(middle + u, y0 + v, down + dither(middle + u, v + 99) * 0.18 < 0.35 ? rgbOf(0.92, 0.15, 95) : down + dither(middle + u, v + 99) * 0.18 < 0.62 ? orange[4] : magenta[4]);
  }
  for (let x = 0; x < width; x++) {
    const away = Math.min(1, Math.abs(x - middle) / (height * 0.75)), peak = Math.abs(((x * 0.9 + 7) % 26) - 13) / 13, small = Math.abs(((x * 1.7) % 15) - 7.5) / 7.5;
    const top = Math.floor(line - away * height * (0.05 + 0.2 * peak + 0.07 * small));
    for (let y = top; y < line; y++) grid.set(x, y, y === top ? cyan[4] : (x + y) % 6 === 0 || (x - y + 600) % 6 === 0 ? violet[2] : black);
  }
  for (let y = line; y < height; y++) {
    const near = (y - line + 0.6) / (height - line), depth = 1 / near, across = 0.5 / near;
    for (let x = 0; x < width; x++) {
      const lane = ((x - middle) * across) / 7, isLane = near > 0.26 && Math.abs(lane - Math.round(lane)) < 0.5 * (across / 7) + 0.03;
      const isRow = (depth * 2.2 + frame * 0.16) % 1 < 0.13 + 0.12 * near && near > 0.06;
      grid.set(x, y, y === line ? magenta[5] : isLane || isRow ? (near < 0.25 ? magenta[3] : magenta[4]) : near < 0.3 ? rgbOf(0.27, 0.13, 305) : rgbOf(0.18, 0.09, 290));
    }
  }
};

const DRONE = ["rrr.....rrr", ".d.......d.", ".ddsssssdd.", "...slllss..", "...sleess..", "....sss....", "....d.d...."];
const drones: Drawing = (grid, frame) => {
  // Brackets that close in and let go.
  const out = Math.floor(frame / 10) % 6 === 0 ? 1 : 2;
  for (const [x, y, a, b] of [[START - 1 - out, START - 1 - out, 1, 1], [END + out, START - 1 - out, -1, 1], [START - 1 - out, END + out, 1, -1], [END + out, END + out, -1, -1]] as const) {
    for (let j = 0; j < 10; j++) { grid.set(x + a * j, y, cyan[j < 7 ? 5 : 3]); grid.set(x, y + b * j, cyan[j < 7 ? 5 : 3]); if (j < 6) { grid.set(x + a * j, y + b, cyan[3]); grid.set(x + a, y + b * j, cyan[3]); } }
  }
  for (let j = 0; j < 11; j++) {
    const isOn = (j + (frame >> 1)) % 11 < 7;
    grid.set(START - 4, 18 + j, isOn ? cyan[4] : cyan[1]); if (j % 2 === 0) grid.set(START - 5, 18 + j, isOn ? cyan[3] : cyan[1]);
    box(grid, END + 2, 18 + j, 1 + chance(j, frame >> 2) * 4, 1, j % 2 ? magenta[4] : cyan[3]);
  }
  const fly = (x: number, y: number, seed: number) => {
    const px = Math.round(x), py = Math.round(y), isOn = (frame + seed) % 8 < 4;
    stamp(grid, DRONE, px - 5, py - 3, (mark, u) => (mark === "r" ? ((frame + u) % 2 ? white : steel[4]) : mark === "l" ? steel[5] : mark === "s" ? steel[4] : mark === "e" ? (isOn ? magenta[4] : cyan[5]) : steel[2]));
  };
  fly(12 + Math.sin(frame / 11) * 3, 4 + Math.sin(frame / 6) * 1, 0);
  fly(37 + Math.sin(frame / 13 + 2) * 3, 5 + Math.sin(frame / 7 + 1) * 1.2, 4);
  // A strip of lights at the foot.
  for (let j = 0; j < 20; j++) grid.set(14 + j, END + 4, (j - frame + 200) % 10 < 4 ? magenta[4] : magenta[1]);
};
const city: Drawing = (grid, frame) => {
  const { width, height } = grid;
  sky(grid, [rgbOf(0.17, 0.06, 275), rgbOf(0.25, 0.1, 285), rgbOf(0.4, 0.15, 315), rgbOf(0.6, 0.17, 350), rgbOf(0.74, 0.14, 25)]);
  disc(grid, width * 0.8, height * 0.34, height * 0.2, rgbOf(0.82, 0.12, 20));
  for (let j = 0; j < 3; j++) box(grid, width * 0.8 - height * 0.2, height * (0.37 + j * 0.06), height * 0.42, 1, rgbOf(0.55, 0.17, 345));
  const row = (seed: number, wide: number, low: number, high: number, wall: Rgb, side: Rgb, lights: Rgb[], chanceOf: number) => {
    for (let i = -1; i * wide < width + wide; i++) {
      const x = Math.floor(i * wide + chance(i + 9, seed) * wide * 0.4), w = Math.floor(wide * (0.7 + chance(i + 9, seed, 1) * 0.45)), top = Math.floor(height * (1 - low - (high - low) * chance(i + 9, seed, 2)));
      box(grid, x, top, w, height - top, wall); box(grid, x + w - 2, top, 2, height - top, side); box(grid, x, top, w, 1, side);
      if (chance(i + 9, seed, 3) > 0.5) { box(grid, x + w * 0.5, top - 5, 1, 5, wall); if (frame % 14 < 7) grid.set(x + w * 0.5, top - 6, rgbOf(0.7, 0.2, 25)); }
      if (chance(i + 9, seed, 6) > 0.6) box(grid, x + 2, top - 2, w * 0.5, 2, wall);
      for (let y = top + 3; y < height - 1; y += 3) for (let u = 2; u < w - 3; u += 2) if (chance(u + i * 31, y, seed + (chance(u, y, i + 9) > 0.96 ? frame >> 4 : 0)) < chanceOf) grid.set(x + u, y, lights[Math.floor(chance(u, y, i + 20) * lights.length)] ?? white);
    }
  };
  row(3, 11, 0.38, 0.72, rgbOf(0.36, 0.12, 312), rgbOf(0.43, 0.14, 325), [rgbOf(0.56, 0.16, 335)], 0.25);
  // Cars in two lanes, each with a trail.
  for (let i = 0; i < width / 26 + 2; i++) {
    const lane = i % 2, speed = lane ? -0.9 : 1.2, span = width + 40;
    const x = ((((chance(i, 51) * span + frame * speed) % span) + span) % span) - 20, y = height * (lane ? 0.3 : 0.42) + chance(i, 52) * 5, of = lane ? magenta : cyan;
    for (let j = 0; j < 11; j++) if (j < 5 || dither(x - j, y) > 0.4) grid.set(x - j * Math.sign(speed), y, of[j < 1 ? 6 : j < 4 ? 5 : j < 7 ? 4 : 3]);
    box(grid, x - 1, y - 1, 3, 1, steel[5]);
  }
  row(7, 17, 0.2, 0.52, rgbOf(0.24, 0.08, 290), rgbOf(0.31, 0.1, 300), [rgbOf(0.86, 0.12, 85), cyan[4], magenta[4]], 0.3);
  for (let i = 0; i * 46 < width; i++) {
    const x = Math.floor(i * 46 + 22 + chance(i, 61) * 14), y = Math.floor(height * 0.56), of = i % 2 ? cyan : magenta, isOn = (frame + i * 17) % 61 > 2;
    box(grid, x, y, 7, height * 0.3, black);
    for (let j = 0; j < height * 0.3; j++) { grid.set(x, y + j, of[isOn ? 4 : 2]); grid.set(x + 6, y + j, of[isOn ? 4 : 2]); }
    for (let j = 2; j < height * 0.3 - 2; j += 4) for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) if (chance(u + v * 3, j, i) > 0.4) grid.set(x + 2 + u, y + j + v, of[isOn ? 5 : 2]);
  }
  row(11, 23, 0.04, 0.24, black, rgbOf(0.2, 0.06, 290), [cyan[4], rgbOf(0.86, 0.12, 85)], 0.16);
};

/** The band of a ring seen from its side, turned: how far out a place is on it, and whether it passes in front. */
function ringAt(u: number, v: number, turn: number, flat: number) {
  const cos = Math.cos(turn), sin = Math.sin(turn), a = u * cos + v * sin, b = (-u * sin + v * cos) / flat;
  return { far: Math.hypot(a, b), isNear: b > 0, angle: Math.atan2(b, a) };
}
const bands = [rgbOf(0.88, 0.07, 85), rgbOf(0.74, 0.12, 60), rgbOf(0.9, 0.05, 90), rgbOf(0.62, 0.14, 40), rgbOf(0.8, 0.1, 70)];
const orbit: Drawing = (grid, frame) => {
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const { far, isNear, angle } = ringAt(x - 23.5, y - 27, -0.36, 0.3);
      if (far < 18.4 || far > 24.6 || (!isNear && !isOutside(x, y)) || (far > 21.4 && far < 22.3)) continue;
      const bright = 0.55 + 0.45 * Math.cos(angle - frame / 8);
      grid.set(x, y, bright > 0.94 ? white : step(far < 21.4 ? orange : violet, 2.6 + bright * 2.2 + dither(x, y) * 0.7, 5));
    }
  }
  const at = frame / 15, behind = Math.sin(at) < 0;
  const a = Math.cos(at) * 22, b = Math.sin(at) * 22 * 0.3, x = 23.5 + a * Math.cos(-0.36) - b * Math.sin(-0.36), y = 27 + a * Math.sin(-0.36) + b * Math.cos(-0.36);
  for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (u * u + v * v < 10 && (!behind || isOutside(Math.floor(x + u), Math.floor(y + v)))) grid.set(x + u, y + v, step(cyan, 4.4 - (u + v) * 0.5, 6));
  // A rocket and a few stars.
  const ROCKET = ["....ww", "...wws", "..wcws", ".swwws", "rssws.", ".fsrr.", "ff.r..", "f....."];
  stamp(grid, ROCKET, 38, 1 + (frame % 12 < 6 ? 0 : 1), (mark) => (mark === "w" ? white : mark === "s" ? steel[4] : mark === "c" ? cyan[4] : mark === "r" ? magenta[3] : frame % 4 < 2 ? orange[5] : orange[4]));
  [[5, 5, 0], [19, 3, 4], [4, 42, 8], [30, 45, 3], [44, 41, 6]].forEach(([sx = 0, sy = 0, late = 0]) => sparkle(grid, sx, sy, (frame + late * 3) % 22 < 6 ? 2 : (frame + late * 3) % 22 < 14 ? 1 : 0, late % 2 ? violet : cyan));
};
const planet: Drawing = (grid, frame) => {
  const { width, height } = grid, x0 = width * (width > 200 ? 0.6 : 0.68), y0 = height * 0.47, r = height * 0.29;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cloud = noise(x * 0.028 + frame * 0.004, y * 0.05, 2) * 0.6 + noise(x * 0.075, y * 0.11, 4) * 0.4, other = noise(x * 0.022 + 9, y * 0.045, 8), light = cloud * 5.2 - 1.5 + dither(x, y) * 0.9;
      grid.set(x, y, light < 0.7 ? rgbOf(0.14, 0.05, 285) : step(other > 0.52 ? magenta : other > 0.4 ? violet : cyan, light - 0.4, 3));
    }
  }
  for (let i = 0; i < width / 1.6; i++) {
    const x = chance(i, 1) * width, y = chance(i, 2) * height, twinkle = (frame / 6 + chance(i, 3) * 9) % 5;
    grid.set(x, y, twinkle < 1 ? white : violet[4]);
    if (i % 23 === 0) sparkle(grid, x, y, twinkle < 1.5 ? 2 : 1, cyan);
  }
  const go = (frame * 3.2) % (width * 1.6);
  for (let j = 0; j < 14; j++) grid.set(width * 0.15 + go - j, height * 0.1 + go * 0.22 - j * 0.22, step(cyan, 6 - j / 2.5));
  const ring = (isFront: boolean) => {
    for (let y = Math.floor(y0 - r * 1.6); y < y0 + r * 1.6; y++) for (let x = Math.floor(x0 - r * 2.5); x < x0 + r * 2.5; x++) {
      const { far, isNear, angle } = ringAt(x - x0, y - y0, -0.32, 0.27), out = far / r;
      if (isNear !== isFront || out < 1.35 || out > 2.3 || (out > 1.84 && out < 1.93)) continue;
      const dust = chance(Math.floor(far), Math.floor(angle * 9 - frame / 6), 3);
      grid.set(x, y, step(out < 1.84 ? orange : violet, 3.1 + Math.sin(far * 1.4) * 0.9 + dust * 1.1 - (x < x0 - r * 0.5 && !isFront ? 1.4 : 0), 5));
    }
  };
  ring(false);
  for (let v = -Math.ceil(r); v <= r; v++) for (let u = -Math.ceil(r); u <= r; u++) {
    const far = Math.hypot(u, v) / r;
    if (far > 1) continue;
    const tilt = v + u * 0.33, band = bands[Math.abs(Math.floor(tilt * 0.42 + Math.sin(u * 0.22 + frame / 14) * 0.5 + 40)) % bands.length] ?? white, shade = (u * 0.8 + v * 0.7) / r + dither(x0 + u, y0 + v) * 0.35;
    grid.set(x0 + u, y0 + v, shade > 0.85 ? rgbOf(0.28, 0.08, 330) : shade > 0.5 ? rgbOf(0.48, 0.13, 25) : band);
  }
  ring(true);
  const at = frame / 40 + 2.4, mx = x0 + Math.cos(at) * r * 3, my = y0 - height * 0.1 + Math.sin(at) * r * 0.9;
  for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) if (u * u + v * v < 15) grid.set(mx + u, my + v, step(cyan, 4.6 - (u + v) * 0.5));
};

/** One letter of a script nobody reads, 3 by 5, light at the head of what falls. */
function letter(grid: Grid, x: number, y: number, seed: number, color: Rgb, isIn: (x: number, y: number) => boolean = () => true) {
  for (let v = 0; v < 5; v++) for (let u = 0; u < 3; u++) if ((v % 2 === 0 ? chance(seed, u + v * 3) > 0.32 : chance(seed, u + v * 3) > 0.55) && isIn(x + u, y + v)) grid.set(x + u, y + v, color);
}
const BRACE = [".....mmm", "...mmmmm", "..mmmm..", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", ".mmmm...", "mmmm....", "mmm.....", "mmmm....", ".mmmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmm...", "..mmmm..", "...mmmmm", ".....mmm"];
const code: Drawing = (grid, frame) => {
  // Letters fall behind the face, and a brace stands on each side of it.
  for (let c = 0; c < 12; c++) {
    const length = 5 + Math.floor(chance(c, 71) * 4), head = Math.floor(frame / 2.2 + chance(c, 72) * 40) % (9 + length);
    for (let j = 0; j < length; j++) {
      const row = head - j;
      if (row >= 0) letter(grid, c * 4 + 1, row * 6 - 1, c * 91 + row * 7 + (chance(c, row, frame >> 3) > 0.9 ? frame : 0), j === 0 ? white : step(lime, 5 - (j / length) * 4), isOutside);
    }
  }
  const glint = (frame * 1.3) % 44;
  for (const side of [0, 1]) {
    for (const edge of [true, false]) BRACE.forEach((row, y) => [...row].forEach((mark, i) => {
      if (mark === ".") return;
      const x = side ? 47 - i : i;
      if (edge) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) grid.set(x + a, 10 + y + b, black);
      else grid.set(x, 10 + y, Math.abs(y - glint) < 2 ? white : lime[i % 8 < 3 ? 5 : 4]);
    }));
  }
  if (frame % 10 < 6) { box(grid, 19, 42, 10, 3, lime[5]); box(grid, 19, 45, 10, 1, lime[2]); }
};
const rain: Drawing = (grid, frame) => {
  const { width, height } = grid, rows = Math.ceil(height / 6) + 1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) grid.set(x, y, noise(x * 0.05, y * 0.06 - frame * 0.03, 5) + dither(x, y) * 0.3 > 0.85 ? rgbOf(0.2, 0.06, 160) : rgbOf(0.13, 0.03, 165));
  // Far ones small and dim, near ones over them.
  for (let c = 0; c < width / 4; c++) for (let j = 0; j < 9; j++) {
    const row = Math.floor(frame / 3.4 + chance(c, 81) * 60) % (rows * 2 + 9) - j;
    if (j % 2 === 0) grid.set(c * 4 + 2, row * 3, lime[2]);
    grid.set(c * 4 + 3, row * 3 + 1, lime[1]);
  }
  for (let c = 0; c < width / 5; c++) {
    const length = 6 + Math.floor(chance(c, 82) * 8), speed = 1.5 + chance(c, 83) * 2.4, head = Math.floor(frame / speed + chance(c, 84) * 50) % (rows + 2);
    if (chance(c, 85) < 0.12) continue;
    for (let j = 0; j < length; j++) {
      const row = head - j;
      if (row >= 0) letter(grid, c * 5 + 1, row * 6, c * 57 + row * 11 + (chance(c, row, frame >> 2) > 0.92 ? frame : 0), j === 0 ? white : step(lime, 5.4 - (j / length) * 4.4));
    }
  }
};

export const futureDecorations = { neon, drones, orbit, code };
export const futureScenes = { neon: road, drones: city, orbit: planet, code: rain };
