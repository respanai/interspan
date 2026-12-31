import { box, disc, ground, sky, sparkle } from "./pixel-brush";
import { chance, dither, noise, ramp, rgbOf, step, type Drawing, type Grid, type Ramp, type Rgb } from "./pixel-grid";

// A train: on tracks that run round the face, and over a viaduct at dusk. In colors of its own.

const white = rgbOf(0.98, 0.01, 90), black = rgbOf(0.17, 0.02, 280);
const red = ramp(25, 0.19), gold: Ramp = [rgbOf(0.3, 0.07, 60), rgbOf(0.45, 0.1, 65), rgbOf(0.6, 0.13, 70), rgbOf(0.74, 0.15, 78), rgbOf(0.85, 0.15, 88), rgbOf(0.93, 0.1, 95), rgbOf(0.98, 0.04, 100)];
const green = ramp(160, 0.1), steel = ramp(270, 0.025), wood = ramp(55, 0.07), stone = ramp(40, 0.035);

/** The line the rails keep to: a square round the face with its corners rounded. */
const HALF = 20, TURN = 8, SIDE = 2 * (HALF - TURN), BEND = (TURN * Math.PI) / 2, LOOP = 4 * (SIDE + BEND);
/** How far along the line a place is, and how far outside it. */
function onLine(x: number, y: number): [number, number] {
  let u = x - 23.5, v = y - 23.5, turns = 0;
  // Turned until it is on the top side or in the corner after it.
  while (!(-v >= Math.abs(u) && u >= TURN - HALF && u < HALF - TURN) && !(u >= HALF - TURN && v <= -(HALF - TURN)) && turns < 4) { [u, v] = [v, -u]; turns++; }
  const start = turns * (SIDE + BEND);
  if (u < HALF - TURN) return [start + u + HALF - TURN, -v - HALF];
  const a = u - (HALF - TURN), b = -v - (HALF - TURN);
  return [start + SIDE + Math.atan2(a, b) * TURN, Math.hypot(a, b) - TURN];
}
/** Where a place on the line is. */
function placeOn(at: number, out = 0): [number, number] {
  const k = ((at % LOOP) + LOOP) % LOOP, turns = Math.floor(k / (SIDE + BEND)), along = k % (SIDE + BEND);
  const angle = Math.max(0, along - SIDE) / TURN, straight = Math.min(along, SIDE) - (HALF - TURN);
  let u = along <= SIDE ? straight : HALF - TURN + Math.sin(angle) * (TURN + out), v = along <= SIDE ? -HALF - out : -(HALF - TURN) - Math.cos(angle) * (TURN + out);
  for (let i = 0; i < turns; i++) [u, v] = [-v, u];
  return [23.5 + u, 23.5 + v];
}

/** Each car from its front: how long it is and what it is painted. */
const CARS = [{ long: 17, of: green }, { long: 11, of: red }, { long: 11, of: gold }, { long: 11, of: green }] as const;
const GAP = 2;
/** What a train shows from above, `back` cells behind its front and `out` to the side. */
function trainAt(back: number, out: number): Rgb | null {
  let from = 0;
  for (const [i, { long, of }] of CARS.entries()) {
    const k = back - from, far = Math.abs(out);
    if (k >= -0.5 && k < long) {
      if (far > 3.2) return null;
      const isEdge = k < 0.5 || (i === 0 && k >= 10 && k < 11) || k >= long - 1 || far > 2.4;
      if (i > 0) return isEdge ? of[1] : far < 0.8 ? of[k % 3 < 1.2 ? 6 : 5] : of[out < 0 ? 4 : 3];
      // The engine: lamp, boiler with a gold band and a chimney, then a cab with a roof.
      if (k < 1.6 && far < 1.4) return gold[6];
      if (k >= 10) return isEdge ? red[1] : far < 1 ? red[4] : red[3];
      if (far > 2.4) return k % 3 < 1.5 ? black : steel[3];
      if (k >= 2.8 && k < 5.6 && far < 1.4) return k < 4.4 ? black : steel[2];
      if (k >= 6.6 && k < 7.8) return gold[4];
      return far < 0.7 ? green[5] : green[3];
    }
    if (k >= long && k < long + GAP && far < 0.8) return black;
    from += long + GAP;
  }
  return null;
}

function puff(grid: Grid, x: number, y: number, radius: number, of: Ramp, least: number) {
  for (let v = -Math.ceil(radius); v <= radius; v++) for (let u = -Math.ceil(radius); u <= radius; u++) {
    const far = Math.hypot(u, v) / radius;
    if (far <= 1) grid.set(x + u, y + v, step(of, least + 1.6 - (u + v) / radius / 1.4 + dither(Math.floor(x) + u, Math.floor(y) + v) - 0.5, 6));
  }
}

const train: Drawing = (grid, frame) => {
  const front = frame * 0.9 + 30;
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 48; x++) {
      const [along, out] = onLine(x, y), far = Math.abs(out);
      if (far > 3.6) continue;
      const car = trainAt((((front - along) % LOOP) + LOOP) % LOOP, out);
      if (car) { grid.set(x, y, car); continue; }
      const isTie = along % (LOOP / 28) < 1.9;
      if (far >= 1.5 && far < 2.5) grid.set(x, y, steel[4]);
      else if (isTie) grid.set(x, y, wood[2]);
    }
  }
  // Steam from the chimney stays where it left and thins out.
  for (let i = 0; i < 5; i++) {
    const age = i + (frame % 7) / 7, [x, y] = placeOn(front - 4 - age * 7, 1 + age * 0.9);
    puff(grid, x, y, [0.9, 1.5, 2, 1.5, 0.8][i] ?? 1, steel, 3.6);
  }
  // The signal: it goes green as the train comes by.
  const isNear = (((front - 14) % LOOP) + LOOP) % LOOP < 62;
  box(grid, 1, 38, 4, 7, black); box(grid, 2, 45, 2, 3, steel[3]);
  box(grid, 2, 39, 2, 2, isNear ? red[1] : red[4]); box(grid, 2, 42, 2, 2, isNear ? rgbOf(0.82, 0.2, 150) : green[1]);
};

const WHEEL = 2.6;
const viaduct: Drawing = (grid, frame) => {
  const { width, height } = grid, deck = Math.floor(height * 0.66);
  sky(grid, [rgbOf(0.32, 0.1, 285), rgbOf(0.46, 0.14, 310), rgbOf(0.64, 0.16, 350), rgbOf(0.77, 0.14, 35), rgbOf(0.87, 0.12, 75)], height * 0.82);
  for (let i = 0; i < width / 6; i++) grid.set(chance(i, 1) * width, chance(i, 2) * height * 0.3, (frame / 6 + chance(i, 3) * 9) % 5 < 1 ? white : rgbOf(0.66, 0.09, 310));
  disc(grid, width * 0.62, height * 0.44, height * 0.17, rgbOf(0.95, 0.08, 90));
  // Long clouds, lit from under.
  for (let y = 0; y < height * 0.5; y++) for (let x = 0; x < width; x++) {
    const cloud = noise(x * 0.035 + frame * 0.006, y * 0.24, 5);
    if (cloud > 0.66 + dither(x, y) * 0.05) grid.set(x, y, cloud > 0.75 ? rgbOf(0.86, 0.09, 40) : rgbOf(0.72, 0.13, 10));
  }
  ground(grid, (x) => height * (0.6 - 0.16 * noise(x * 0.035, 1, 3) - 0.05 * noise(x * 0.12, 1, 4)), (_x, _y, down) => (down < 1 ? rgbOf(0.6, 0.13, 345) : rgbOf(0.5, 0.12, 325)));
  ground(grid, (x) => height * (0.72 - 0.14 * noise(x * 0.05 + 9, 1, 7)), (x, _y, down) => (down < 2 + dither(x, down) * 2 ? rgbOf(0.42, 0.11, 310) : rgbOf(0.35, 0.09, 300)));
  // Water that mirrors the sky.
  for (let y = Math.floor(height * 0.84); y < height; y++) for (let x = 0; x < width; x++) {
    const near = Math.abs(x - width * 0.62 + Math.sin(y + frame / 6) * 2) < height * 0.14, wave = noise(x * 0.09 + frame * 0.03, y * 0.8, 9);
    grid.set(x, y, near && wave > 0.36 ? rgbOf(0.93, 0.1, 85) : wave > 0.62 ? rgbOf(0.7, 0.14, 15) : wave > 0.45 ? rgbOf(0.48, 0.12, 330) : rgbOf(0.38, 0.1, 305));
  }
  // The viaduct: a deck on round arches.
  const span = Math.max(14, Math.floor(height * 0.3)), r = span / 2 - 2;
  for (let y = deck; y < height * 0.92; y++) for (let x = 0; x < width; x++) {
    const u = (x % span) - span / 2 + 0.5, spring = deck + 4 + r, isOpen = Math.abs(u) < r && (y > spring || Math.hypot(u, y - spring) < r);
    if (isOpen) continue;
    const isRim = !isOpen && y <= spring && Math.hypot(u, y - spring) < r + 1.2;
    grid.set(x, y, y === deck ? stone[5] : y === deck + 2 ? stone[2] : isRim ? stone[5] : (y + (Math.floor(y / 3) % 2 ? x : x + 2)) % 5 === 0 || y % 3 === 0 ? stone[2] : u > r ? stone[3] : stone[4]);
  }
  // The train, side on.
  const cars = Math.max(3, Math.min(7, Math.round(width / 40))), long = 27 + cars * 21, lap = width + long + 30;
  const front = Math.floor((((width * 0.97 + (frame - 20) * 1.3) % lap) + lap) % lap), rail = deck - 1;
  for (let i = 0; i < 9; i++) {
    const age = i + (frame % 6) / 6, x = front - 6 - age * 7.8, y = rail - 16 - age * 1.5 - Math.sin(age * 1.7) * 0.8;
    puff(grid, x, y, 1.6 + age * 0.42, stone, 3.8);
  }
  const wheel = (x: number, size: number) => { disc(grid, x, rail - size + 0.5, size, black); grid.set(x + Math.cos(frame / 2) * size * 0.6, rail - size + 0.5 + Math.sin(frame / 2) * size * 0.6, steel[5]); grid.set(x, rail - size + 0.5, steel[4]); };
  for (let i = 0; i < cars; i++) {
    const x = front - 27 - i * 21 - 20, of = i % 3 === 1 ? gold : i % 3 === 2 ? green : red;
    box(grid, x - 1, rail - 3, 22, 1, black);
    box(grid, x, rail - 10, 19, 7, of[3]); box(grid, x, rail - 11, 19, 1, of[5]); box(grid, x, rail - 4, 19, 1, of[2]); box(grid, x + 1, rail - 12, 17, 1, steel[3]);
    for (let k = 0; k < 4; k++) box(grid, x + 2 + k * 4, rail - 9, 3, 3, chance(i, k, 4) > 0.15 ? gold[5] : black);
    for (const k of [3, 15]) wheel(x + k, 1.6);
  }
  const x = front - 25;
  box(grid, x, rail - 14, 8, 11, red[3]); box(grid, x - 1, rail - 15, 10, 1, black); box(grid, x + 2, rail - 12, 4, 4, gold[5]);
  box(grid, x + 8, rail - 10, 14, 6, green[2]); box(grid, x + 8, rail - 10, 14, 1, green[4]); box(grid, x + 8, rail - 9, 14, 1, green[3]);
  for (const k of [11, 16]) box(grid, x + k, rail - 10, 1, 6, gold[4]);
  box(grid, x + 12, rail - 12, 3, 2, gold[4]);
  box(grid, x + 18, rail - 14, 3, 4, black); box(grid, x + 17, rail - 15, 5, 1, black);
  box(grid, x + 22, rail - 9, 1, 4, black); box(grid, x + 23, rail - 9, 2, 2, gold[6]);
  box(grid, x - 1, rail - 4, 24, 1, red[2]); box(grid, x + 23, rail - 3, 2, 2, red[3]);
  wheel(x + 4, WHEEL); wheel(x + 11, WHEEL); wheel(x + 17, WHEEL); wheel(x + 22, 1.6);
  for (let k = 0; k < 20; k++) for (let v = -k / 5; v <= k / 5; v++) if (dither(x + 25 + k, rail - 8 + Math.floor(v)) > 0.45 + k / 40) grid.set(x + 25 + k, rail - 8 + v, gold[5]);
  sparkle(grid, width * 0.2, height * 0.14, (frame >> 2) % 6 < 2 ? 2 : 1, gold);
};

export const railDecorations = { train };
export const railScenes = { train: viaduct };
