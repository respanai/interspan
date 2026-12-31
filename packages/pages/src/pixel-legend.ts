import { box, disc, END, ground, isOutside, rim, sky, sparkle, stamp, START } from "./pixel-brush";
import { chance, dither, flame, noise, ramp, rgbOf, step, type Drawing, type Grid, type Ramp, type Rgb } from "./pixel-grid";

// The loud ones: liquid chrome, an arcade and a dragon. In colors of their own.

const white = rgbOf(0.99, 0, 0), black = rgbOf(0.13, 0.03, 285);
const pink = ramp(350, 0.2), cyan = ramp(210, 0.13), jade = ramp(162, 0.14), amber: Ramp = [rgbOf(0.3, 0.07, 50), rgbOf(0.45, 0.11, 50), rgbOf(0.62, 0.15, 60), rgbOf(0.76, 0.16, 75), rgbOf(0.86, 0.16, 90), rgbOf(0.93, 0.11, 98), rgbOf(0.98, 0.04, 100)];
const fire: Ramp = [rgbOf(0.25, 0.09, 20), rgbOf(0.42, 0.16, 25), rgbOf(0.56, 0.21, 28), rgbOf(0.67, 0.2, 42), rgbOf(0.79, 0.17, 65), rgbOf(0.91, 0.14, 95), rgbOf(0.98, 0.05, 100)];

/** What chrome mirrors, by how it is turned: sky, a dark horizon, and a sheen that runs from pink to blue to mint. */
const mirror: Rgb[] = [white, rgbOf(0.93, 0.05, 210), rgbOf(0.84, 0.1, 230), rgbOf(0.74, 0.14, 270), rgbOf(0.5, 0.16, 290), rgbOf(0.28, 0.1, 290), rgbOf(0.68, 0.2, 340), rgbOf(0.83, 0.12, 350), rgbOf(0.92, 0.07, 60), rgbOf(0.93, 0.08, 165)];
const shine = (at: number, x: number, y: number) => mirror[(((Math.floor(at + dither(x, y) * 0.8) % mirror.length) + mirror.length) % mirror.length)] ?? white;

/** Liquid: every ball pulls on a place, and where they pull hard enough it is wet. */
function liquid(grid: Grid, balls: (readonly [number, number, number])[], frame: number, isIn: (x: number, y: number) => boolean = () => true, edge?: Rgb) {
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      if (!isIn(x, y)) continue;
      let pull = 0, a = 0, b = 0;
      for (const [u, v, r] of balls) {
        const far = (x - u) ** 2 + (y - v) ** 2 + 0.01, by = (r * r) / far;
        pull += by; a += ((x - u) * by) / far; b += ((y - v) * by) / far;
      }
      if (pull < 1) continue;
      if (pull < 1.16 && edge) { grid.set(x, y, edge); continue; }
      const slope = Math.atan2(b, a) / 6.283, deep = Math.min(3, pull);
      grid.set(x, y, pull > 1.5 && a < 0 && b < 0 && pull < 2 ? white : shine(slope * 10 + deep * 2.4 - frame / 9, x, y));
    }
  }
}
const drip: Drawing = (grid, frame) => {
  const balls: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) balls.push([4 + i * 5, 3.6 + Math.sin(i * 1.9 + frame / 13) * 0.7, 2]);
  // Each drop hangs, lets go and falls.
  [[4, 24, 0], [10, 9, 12], [40, 14, 25], [44, 32, 37], [31, 5, 19], [21, 4, 5]].forEach(([x = 0, long = 0, late = 0]) => {
    const hang = long * (0.75 + 0.25 * Math.sin(frame / 12 + late));
    for (let j = 0; j < hang; j += 2) balls.push([x, 7 + j, 1.05 - (j / hang) * 0.35]);
    balls.push([x, 7 + hang, 1.9]);
    const fall = ((frame + late * 3) % 64) / 22;
    if (fall < 1 && !(x > START && x < END)) balls.push([x, 9 + hang + fall * fall * 34, 1.5]);
  });
  for (let i = 0; i < 6; i++) balls.push([6 + i * 7.4, 45 + Math.sin(i * 2.3 + frame / 11) * 0.7, 2.1 + (i % 2) * 0.6]);
  liquid(grid, balls, frame, (x, y) => isOutside(x, y) || y < 17, rgbOf(0.32, 0.12, 290));
  [[7, 3, 0], [37, 5, 9], [45, 41, 15], [13, 44, 21]].forEach(([x = 0, y = 0, late = 0]) => { if ((frame + late) % 26 < 9) sparkle(grid, x, y, (frame + late) % 26 < 5 ? 3 : 1, [white, white, white, pink[5], cyan[5], white, white]); });
};
const chrome: Drawing = (grid, frame) => {
  const { width, height } = grid;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const at = noise(x * 0.022 + frame * 0.006, y * 0.035, 3) * 5 + (y / height) * 1.4;
    grid.set(x, y, [rgbOf(0.24, 0.1, 285), rgbOf(0.34, 0.15, 295), rgbOf(0.46, 0.19, 315), rgbOf(0.6, 0.2, 345), rgbOf(0.72, 0.17, 10), rgbOf(0.8, 0.13, 45), rgbOf(0.8, 0.13, 45)][Math.min(6, Math.max(0, Math.floor(at + dither(x, y) - 0.6)))] ?? black);
  }
  const balls: [number, number, number][] = [];
  for (let i = 0; i < width / 17 + 2; i++) {
    const time = frame / (26 + 16 * chance(i, 7)) + i * 2.4;
    balls.push([i * 17 + Math.sin(time * 0.8) * 9, height * (0.5 + 0.44 * Math.sin(time)), height * (0.06 + 0.09 * chance(i, 8))]);
  }
  for (let i = 0; i < width / 20 + 1; i++) balls.push([i * 20, height + 3, height * 0.075], [i * 20 + 9, -3, height * 0.065]);
  liquid(grid, balls, frame, undefined, rgbOf(0.2, 0.09, 290));
  for (let i = 0; i < width / 22; i++) if ((frame + i * 7) % 31 < 8) sparkle(grid, chance(i, 9) * width, chance(i, 10) * height, (frame + i * 7) % 31 < 4 ? 3 : 1, [white, white, white, white, white, white, white]);
};

const BUG = [["m.........m", ".m..mmm..m.", "..mmmmmmm..", ".mmmwwwmmm.", "mmmwwkwwmmm", "mmmwwwwwmmm", ".mmmwwwmmm.", "..m.mmm.m.."], ["...........", "m...mmm...m", ".mmmmmmmmm.", ".mmmwwwmmm.", ".mmwwwkwmm.", ".mmwwwwwmm.", ".mmmwwwmmm.", ".m..mmm..m."]];
const HEART = [".kk.kk.", "krrkrrk", "krwrrrk", "krrrrrk", ".krrrk.", "..krk..", "...k..."];
/** A bug with one eye. */
function bug(grid: Grid, x: number, y: number, frame: number, of: Ramp) {
  stamp(grid, BUG[Math.floor(frame / 6) % 2] ?? [], Math.round(x), Math.round(y), (mark, _, v) => (mark === "k" ? black : mark === "w" ? white : of[v < 3 ? 5 : 4]));
}
/** A coin that spins, by how wide it looks. */
function coin(grid: Grid, x: number, y: number, frame: number) {
  const half = Math.abs(Math.cos(frame / 5)) * 3.4;
  for (let v = -4; v <= 4; v++) {
    const wide = Math.max(0.5, half * Math.sqrt(1 - (v / 4.6) ** 2));
    for (let u = -Math.round(wide); u <= Math.round(wide); u++) grid.set(x + u, y + v, Math.abs(u) >= Math.round(wide) || Math.abs(v) === 4 ? amber[2] : u < -wide * 0.2 ? amber[5] : Math.abs(u) < 1 && Math.abs(v) < 3 ? amber[2] : amber[4]);
  }
}
const arcade: Drawing = (grid, frame) => {
  // The bulbs of a sign, chasing each other.
  for (let i = -8; i < 8 * 17; i += 4) {
    const k = ((i % 144) + 144) % 144, u = k % 36, on = Math.floor(k / 36), [x, y] = on === 0 ? [5.5 + u, 5] : on === 1 ? [41, 5.5 + u] : on === 2 ? [41.5 - u, 41] : [5, 41.5 - u];
    const phase = (Math.floor(k / 4) - Math.floor(frame / 3) + 300) % 3, of = Math.floor(k / 4) % 2 ? pink : cyan;
    box(grid, x - 1, y - 1, 4, 4, black); box(grid, x, y, 2, 2, phase === 0 ? white : of[phase === 1 ? 4 : 2]);
    if (phase === 0) { grid.set(x - 1, y, of[4]); grid.set(x + 2, y + 1, of[4]); grid.set(x, y - 1, of[4]); grid.set(x + 1, y + 2, of[4]); }
  }
  for (let i = 0; i < 3; i++) stamp(grid, HEART, 1 + i * 8, frame % 24 === i * 3 ? 0 : 1, (mark) => (mark === "k" ? black : mark === "w" ? white : pink[mark === "r" ? 3 : 5]));
  box(grid, 34, 0, 13, 10, black); bug(grid, 35 + (Math.floor(frame / 12) % 2), 1, frame, jade);
  disc(grid, 41, 41, 5.6, black); coin(grid, 41, 41, frame);
  // A counter that never stops.
  box(grid, 3, 39, 22, 8, black);
  const count = String((frame * 25) % 99999).padStart(5, "0");
  [...count].forEach((n, i) => { const shape = ["75557", "26227", "71747", "71717", "55711", "74717", "74757", "71111", "75757", "75717"][Number(n)] ?? ""; [...shape].forEach((bits, v) => { for (let u = 0; u < 3; u++) if (Number(bits) & (4 >> u)) grid.set(4 + i * 4 + u, 41 + v, amber[4]); }); });
};
/** A small robot, in two steps. */
const ROBOT = [["...a....", "...s....", ".ssssss.", ".skkkks.", ".sekeks.", ".ssssss.", "..bbbb..", "s.bwwb.s", "..bbbb..", ".ss..ss."], ["....a...", "...s....", ".ssssss.", ".skkkks.", ".sekeks.", ".ssssss.", "..bbbb..", ".sbwwbs.", "..bbbb..", "...ss..."]];
const level: Drawing = (grid, frame) => {
  const { width, height } = grid, unit = 8, floor = height - 10, move = Math.floor(frame * 0.9), far = Math.floor(frame * 0.35);
  sky(grid, [rgbOf(0.36, 0.17, 285), rgbOf(0.5, 0.2, 310), rgbOf(0.66, 0.2, 345), rgbOf(0.82, 0.13, 40)], floor);
  // Squares of a sunset, hills in steps, and a tower or two.
  const x0 = width * 0.32, r = height * 0.26;
  for (let v = -r; v < r; v += 2) for (let u = -r; u < r; u += 2) if (Math.hypot(u + 1, v + 1) < r) box(grid, x0 + u, height * 0.42 + v, 2, 2, v < 0 ? amber[5] : amber[4]);
  for (let x = 0; x < width; x++) {
    const at = Math.floor((x + far) / 4), top = floor - 4 * Math.floor(2 + 2.6 * Math.abs(Math.sin(at * 0.21)) + 1.4 * Math.abs(Math.sin(at * 0.5)));
    for (let y = top; y < floor; y++) grid.set(x, y, y < top + 2 ? rgbOf(0.52, 0.16, 300) : ((x + far) >> 2) + (y >> 2) & 1 ? rgbOf(0.35, 0.14, 290) : rgbOf(0.38, 0.15, 292));
  }
  for (let x = 0; x < width; x++) {
    const at = x + move, block = Math.floor(at / unit), u = at - block * unit, isGap = block % 23 === 17 || block % 23 === 18;
    if (!isGap) for (let y = floor; y < height; y++) grid.set(x, y, y < floor + 3 ? (y === floor ? jade[5] : (at & 3) + (y - floor) < 4 ? jade[4] : jade[3]) : u === 0 || (y - floor) === 6 ? amber[0] : (u + (y - floor) * 3) % 7 === 0 ? amber[1] : rgbOf(0.55, 0.12, 45));
    else for (let y = floor + 4; y < height; y++) grid.set(x, y, flame(at, height - y, 9, frame) > 0 ? fire[4] : fire[2]);
    const high = block % 11, y1 = floor - 21;
    if (high >= 5 && high <= 7) for (let v = 0; v < unit; v++) {
      const isRim = u === 0 || v === 0 || u === unit - 1 || v === unit - 1;
      grid.set(x, y1 + v, high === 6 ? (isRim ? amber[1] : (u > 2 && u < 5 && v > 1 && v < 6 && v !== 4) ? white : amber[Math.floor(frame / 5) % 4 === 0 ? 5 : 4]) : isRim ? cyan[1] : u === 1 || v === 1 ? cyan[5] : cyan[3]);
    }
  }
  for (let i = Math.floor(move / unit); i < (move + width) / unit + 1; i++) if (i % 11 < 3 || i % 23 === 17) coin(grid, i * unit - move + 4, floor - (i % 23 === 17 ? 17 : 9), frame + i);
  for (let i = 0; i < width / 90 + 1; i++) bug(grid, ((i * 90 + 60 - frame * 0.4) % (width + 20) + width + 20) % (width + 20) - 12, height * 0.12 + Math.sin(frame / 8 + i) * 2, frame, i % 2 ? pink : jade);
  const spot = Math.floor(width * 0.56), under = Math.floor((spot + move + 4) / unit) % 23, leap = under >= 15 && under <= 19 ? Math.sin((((spot + move + 4) / unit - Math.floor((spot + move + 4) / unit / 23) * 23 - 15) / 5) * 3.14) * 13 : 0;
  stamp(grid, ROBOT[leap > 1 ? 0 : Math.floor(frame / 3) % 2] ?? [], spot, Math.round(floor - 10 - leap), (mark) => (mark === "a" ? fire[4] : mark === "s" ? rgbOf(0.88, 0.02, 250) : mark === "e" ? cyan[5] : mark === "b" ? cyan[3] : mark === "w" ? amber[4] : black));
};

const HEAD = [
  "..........hh......hh",
  "....hh...hh.....hh..",
  "...hh...hh....hhh...",
  "...hhh..hhh..hhm....",
  "....hhhhbbhhhbmmm...",
  ".....bbbbbbbbbbbmm..",
  "...bbbllbbbbbbbbbmm.",
  ".bbbbbwkebbbllbbbmmm",
  "bblbbbkkebbbbbllbbm.",
  "bnbbbbbbbbbbbbbbbbmm",
  "bbbbbbbbbbbbgbbbbbm.",
  ".wbwbwbwbbggbbbbbb..",
  "..rrrrrrrgggbbbbb...",
  "..wrwrwbbbggbbbb....",
  "...bbbbbbgg.........",
  "....bbbb............",
];
function dragonHead(grid: Grid, x0: number, y0: number, frame: number, of: Ramp, belly: Ramp) {
  const colorOf = (mark: string): Rgb => mark === "h" ? belly[5] : mark === "m" ? fire[3] : mark === "l" ? of[5] : mark === "w" ? white : mark === "k" ? black : mark === "e" ? (frame % 40 < 2 ? of[2] : amber[4]) : mark === "g" ? belly[4] : mark === "r" ? fire[1] : mark === "n" ? of[1] : of[4];
  HEAD.forEach((row, y) => [...row].forEach((mark, x) => { if (mark !== ".") for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) grid.set(x0 + x + a, y0 + y + b, of[0]); }));
  stamp(grid, HEAD, x0, y0, colorOf);
}
/** A dragon's body along a line, scale by scale, from its tail to its neck, with a mane on its back. */
function dragonBody(grid: Grid, line: (at: number) => readonly [number, number, number], count: number, frame: number, of: Ramp, belly: Ramp) {
  for (const layer of [0, 1]) for (let i = 0; i <= count; i++) {
    const [x, y, r] = line(i / count), [nx, ny] = line(Math.min(1, i / count + 0.01)), [px, py] = line(Math.max(0, i / count - 0.01));
    const long = Math.hypot(nx - px, ny - py) || 1, a = (ny - py) / long, b = -(nx - px) / long;
    if (layer === 0) { disc(grid, x, y, r + 1, of[0]); continue; }
    // `a, b` points to its belly, which is on its left as it flies.
    if (i % 5 < 3) for (let j = 0; j < 2.4 - (i % 5) * 0.6; j++) grid.set(x - a * (r + 0.6 + j), y - b * (r + 0.6 + j), fire[j < 1 ? 3 : 4]);
    for (let j = -r; j <= r; j += 0.5) {
      const side = j / r, isScale = (i + Math.floor(j + 20) * 2) % 4 === 0, lit = Math.abs(((i - frame * 1.6) % 70 + 70) % 70 - 8) < 5;
      grid.set(x + a * j, y + b * j, side > 0.42 ? belly[i % 4 < 1 ? 2 : 4] : step(of, (side < -0.4 ? 4 : 3.4) + (isScale ? -1 : 0) + (lit ? 1.3 : 0), 6));
    }
  }
}
const dragon: Drawing = (grid, frame) => {
  // Round the face against the clock, from its tail at the lower left to its head at the upper left.
  const line = (at: number) => {
    const [x, y] = rim(96 - at * 86), out = 1.6 + Math.sin(at * 20 - frame / 7) * 1.1, r = Math.min(3.3, 0.7 + at * 9);
    const cx = x - 23.5, cy = y - 23.5, corner = Math.hypot(cx, cy) > 19.5 ? 0.9 : 1;
    return [23.5 + (cx + (Math.abs(cx) > Math.abs(cy) ? Math.sign(cx) * out : 0)) * corner, 23.5 + (cy + (Math.abs(cy) >= Math.abs(cx) ? Math.sign(cy) * out : 0)) * corner, r] as const;
  };
  dragonBody(grid, line, 172, frame, jade, amber);
  for (let i = 0; i < 5; i++) grid.set(9 - i * 0.8 + Math.sin(frame / 5) * 0.6, 43 + (i % 3) - 1, fire[4]);
  const bob = Math.round(Math.sin(frame / 9));
  // A pearl it guards, and its breath.
  dragonHead(grid, 4, 1 + bob, frame, jade, amber);
  for (let i = 0; i < 9; i++) { grid.set(3 - Math.sin(i / 2.4) * 2, 13 + bob + i, amber[4]); grid.set(12 + Math.sin(i / 2 + frame / 6) * 1.2, 16 + bob + i * 0.6, amber[4]); }
  for (let i = 0; i < 9; i++) { const up = (frame / 22 + i / 9) % 1; grid.set(3.5 + Math.sin(up * 8 + i) * 2.5, 38 - up * 14, fire[up < 0.4 ? 5 : up < 0.7 ? 4 : 2]); }
  disc(grid, 4, 37, 3.4, fire[2]); disc(grid, 4, 37, 2.4, fire[4]); disc(grid, 3.4, 36, 1, white);
};
const sea: Drawing = (grid, frame) => {
  const { width, height } = grid;
  sky(grid, [rgbOf(0.27, 0.1, 20), rgbOf(0.42, 0.16, 25), rgbOf(0.6, 0.19, 32), rgbOf(0.78, 0.15, 60), rgbOf(0.9, 0.1, 88)], height * 0.9);
  const x0 = width * (width > 200 ? 0.56 : 0.6), y0 = height * 0.42;
  disc(grid, x0, y0, height * 0.34, rgbOf(0.93, 0.08, 90)); disc(grid, x0, y0, height * 0.31, rgbOf(0.97, 0.04, 95));
  ground(grid, (x) => height * 0.8 - Math.max(0, height * 0.4 - Math.abs(((x + 30) % 130) - 65) * 0.8) - Math.sin(x * 0.5) * 0.7, (x, y, down) => (down < 4 + Math.sin(x) * 1.5 ? rgbOf(0.86, 0.08, 50) : rgbOf(0.46, 0.14, 15)));
  // Its body goes up and down through the sky behind its head.
  const head = [width * (width > 200 ? 0.42 : 0.38) + Math.sin(frame / 16) * 2, height * 0.2 + Math.sin(frame / 10) * 2] as const;
  const long = Math.min(width * 0.62, 190);
  const line = (at: number) => { const back = 1 - at; return [head[0] + 15 + back * long, head[1] + 9 + Math.sin(back * long * 0.075 - frame / 9) * height * 0.2 * Math.min(1, back * 4) + back * height * 0.16, Math.min(4.4, 0.8 + at * 7)] as const; };
  dragonBody(grid, line, Math.floor(long * 1.9), -frame, jade, amber);
  dragonHead(grid, Math.round(head[0]), Math.round(head[1]), frame, jade, amber);
  for (const side of [0, 1]) for (let i = 0; i < 16; i++) grid.set(head[0] + 1 + i * (side ? 0.9 : -0.35), head[1] + 13 + i * 0.5 + Math.sin(i / 2.5 - frame / 5 + side) * 1.6, amber[4]);
  // Waves in rows, each a set of rings.
  for (let row = 0; row < 3; row++) {
    const y1 = height * (0.86 + row * 0.085), size = 7 + row * 1.5;
    for (let i = -1; i < width / (size * 1.7) + 2; i++) {
      const cx = i * size * 1.7 + (row % 2) * size * 0.85 + Math.sin(frame / 12 + row * 1.4) * 3, cy = y1 + Math.sin(frame / 9 + i + row) * 0.8 + size * 0.4;
      for (const [r, color] of [[1, rgbOf(0.95, 0.02, 220)], [0.84, rgbOf(0.42, 0.11, 245)], [0.6, rgbOf(0.95, 0.02, 220)], [0.46, rgbOf(0.55, 0.12, 235)], [0.2, rgbOf(0.95, 0.02, 220)]] as const) disc(grid, cx, cy, size * r, color);
    }
  }
};

export const legendDecorations = { drip, arcade, dragon };
export const legendScenes = { drip: chrome, arcade: level, dragon: sea };
