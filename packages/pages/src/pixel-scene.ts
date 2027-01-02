import type { DecorationArt } from "./decoration-art";
import { farmScenes } from "./pixel-farm";
import { futureScenes } from "./pixel-future";
import { legendScenes } from "./pixel-legend";
import { companionScenes } from "./pixel-companions";
import { dayScenes } from "./pixel-day";
import { railScenes } from "./pixel-rail";
import { chance, dither, fill, flame, leaf, rgbOf, step, type Drawing, type Grid, type Ramp, type Rgb } from "./pixel-grid";

// What a ProfileBanner shows: the scene of each decoration, at any size. Every one fills its ground first.

const ink = rgbOf(0.13, 0.02, 305);

function stars(grid: Grid, count: number, of: Ramp, frame: number) {
  for (let i = 0; i < count; i++) {
    const twinkle = (frame / 6 + chance(i, 3) * 9) % 5;
    grid.set(chance(i, 1) * grid.width, chance(i, 2) * grid.height * 0.8, of[twinkle < 1 ? 5 : twinkle < 2.5 ? 3 : 2]);
  }
}

/** Northern lights over hills. */
const aurora: Drawing = (grid, frame, { main, second, third }) => {
  const { width, height } = grid;
  const time = frame / 12;
  fill(grid, main[0]);
  stars(grid, width / 2.6, main, frame);
  [third, main, second].forEach((of, k) => {
    for (let x = 0; x < width; x++) {
      const wave = (x / width) * 7 + k * 2.1;
      const base = height * (0.52 + 0.1 * k) + Math.sin(wave + time * 0.5 + k) * height * 0.13 + Math.sin(wave * 2.3 - time * 0.35) * height * 0.06;
      const length = height * (0.42 + 0.16 * Math.sin(wave * 1.7 + time * 0.6 + k * 2));
      const ray = 0.62 + 0.38 * Math.sin(x * 0.55 + Math.sin(x * 0.13 + time) * 3 + time * 1.4 + k);
      for (let y = Math.max(0, Math.floor(base - length)); y < base; y++) {
        const near = 1 - (base - y) / length;
        const light = near * near * ray * 1.1 * (y > base - 3 ? 0.7 : 1) * 4.6 + dither(x, y) - 0.5;
        if (light > 1) grid.set(x, y, step(of, 1 + light, 5));
      }
    }
  });
  for (let x = 0; x < width; x++) {
    const top = Math.floor(height - height * (0.13 + 0.07 * Math.abs(Math.sin(x * 0.045 + 1)) + 0.05 * Math.abs(Math.sin(x * 0.11 + 0.4))));
    for (let y = top; y < height; y++) grid.set(x, y, y === top ? main[2] : ink);
  }
};

const fireworks: Drawing = (grid, frame, { main, second, third }) => {
  const { width, height } = grid;
  fill(grid, main[0]);
  stars(grid, width / 5, main, frame);
  const round = 46, count = Math.max(7, Math.round(width / 14));
  for (let i = 0; i < count; i++) {
    const at = frame + 500 + Math.floor(chance(i, 77) * round);
    const turn = Math.floor(at / round), since = at % round;
    const x0 = ((i + 0.2 + 0.6 * chance(i, turn)) / count) * width;
    const y0 = height * (0.18 + 0.4 * chance(i, turn, 5));
    const of = [second, main, second, third][Math.floor(chance(i, turn, 8) * 4)] ?? main;
    if (since < 12) {
      const y = height - (height - y0) * (1 - (1 - since / 12) ** 2);
      for (let j = 0; j < 5; j++) grid.set(x0, y + j * 1.4, step(of, 5 - j));
      continue;
    }
    const age = (since - 12) / 32, sparks = 22;
    const radius = height * (0.24 + 0.24 * chance(i, turn, 9));
    if (since < 14) for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) if (u * u + v * v < 6) grid.set(x0 + u, y0 + v, of[6]);
    for (let ring = 0; ring < 2; ring++) {
      for (let k = 0; k < sparks; k++) {
        const angle = (k / sparks) * 6.283 + ring * 0.12;
        for (let tail = 0; tail < 7; tail++) {
          const out = Math.max(0, 1 - (1 - Math.max(0, age - tail * 0.035)) ** 3);
          const far = radius * (ring ? 0.55 : 1) * out;
          if (age >= 0.62 && chance(k, frame >> 1, ring) <= (age - 0.5) * 1.9) continue;
          grid.set(x0 + Math.cos(angle) * far, y0 + Math.sin(angle) * far + age * age * height * 0.16, step(ring ? main : of, Math.max(1, 6 - tail - Math.floor(age * 3))));
        }
      }
    }
  }
};

/** Rain, and lightning every 40 frames. It lights the clouds round it and never the whole scene. */
const storm: Drawing = (grid, frame, { main, second }) => {
  const { width, height } = grid;
  fill(grid, main[0]);
  const every = 40, turn = Math.floor(frame / every), since = frame % every;
  const isLit = since < 9;
  const x0 = width * (0.15 + 0.7 * chance(turn, 4));
  for (let y = 0; y < height * 0.62; y++) {
    for (let x = 0; x < width; x++) {
      const roll = Math.sin((x + frame * 0.35) * 0.09) + Math.sin((x - frame * 0.2) * 0.17 + y * 0.25) + Math.sin((x + frame * 0.5) * 0.041 + 2) * 1.3;
      const low = height * (0.27 + 0.075 * roll);
      if (y >= low) continue;
      const light = isLit ? Math.max(0, 1 - Math.abs(x - x0) / (height * 0.8)) * (1 - since / 9) : 0;
      grid.set(x, y, y > low - 2.5 ? main[2] : step(main, 1 + (1 - y / low) * 1.1 + light * 2.6 + dither(x, y), 4));
    }
  }
  for (let i = 0; i < width * 0.55; i++) {
    const y = (chance(i, 3) * height + frame * (2.6 + chance(i, 2) * 1.6)) % height;
    const x = (chance(i, 1) * (width + height) - y * 0.35 + width) % width;
    if (y > height * 0.34) for (let j = 0; j < 3; j++) grid.set(x + j * 0.35, y - j, main[j ? 2 : 3]);
  }
  if (!isLit) return;
  let x = x0;
  for (let y = Math.floor(height * 0.24); y < height; y++) {
    if (chance(y >> 1, turn) > 0.42) x += chance(y, turn, 2) > 0.5 ? 1.5 : -1.6;
    grid.set(x, y, second[since < 4 ? 6 : since < 7 ? 4 : 3]);
    grid.set(x + 1, y, second[since < 4 ? 5 : 3]);
    if (since < 5) grid.set(x - 1, y, second[3]);
    if (y % 9 !== 4) continue;
    const side = chance(y, turn, 3) > 0.5 ? 1 : -1;
    let branch = x;
    for (let j = 0; j < 7; j++) {
      branch += side * (1 + chance(j, y, turn));
      grid.set(branch, y + j, second[since < 4 ? 4 : 2]);
    }
  }
};

/** Stars rushing past. */
const warp: Drawing = (grid, frame, { main }) => {
  const { width, height } = grid;
  fill(grid, main[0]);
  for (let i = 0; i < width * 1.5; i++) {
    const angle = chance(i, 1) * 6.283;
    const near = (chance(i, 3) + frame * (0.008 + 0.012 * chance(i, 2))) % 1;
    const far = 4 + near ** 2.6 * width * 0.62;
    const length = Math.max(1, Math.floor(1 + near * near * 16));
    for (let j = 0; j < length; j++) {
      const r = far - j;
      if (r > 4) grid.set(width * 0.5 + Math.cos(angle) * r, height * 0.5 + Math.sin(angle) * r, step(main, Math.max(1, Math.round(1.6 + near * 5.2 - (j / length) * 3.4))));
    }
  }
};

const fire: Drawing = (grid, frame, { main }) => {
  const { width, height } = grid;
  fill(grid, main[0]);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const heat = flame(x, height - 1 - y, height * 0.95, frame);
      if (heat > 0.03) grid.set(x, y, step(main, 1 + Math.floor(heat * 4.7 + dither(x, y) * 0.55), y > height - 4 ? 6 : 5));
    }
  }
  for (let i = 0; i < width / 6; i++) {
    const age = (chance(i, 1) + frame / (34 + 30 * chance(i, 2))) % 1;
    grid.set(chance(i, 3) * width + Math.sin(age * 9 + i) * 3, height * (1 - age * 1.1), main[age < 0.5 ? 5 : 4]);
  }
};

/** Leaves falling between trunks onto a heap. */
const falling: Drawing = (grid, frame, { main, dull }) => {
  const { width, height } = grid;
  fill(grid, main[0]);
  for (let i = 0; i < width / 22; i++) {
    const x = (i + 0.3 + chance(i, 6) * 0.5) * 22, thick = 2 + chance(i, 7) * 3;
    for (let y = 0; y < height; y++) for (let u = 0; u < thick; u++) grid.set(x + u + Math.sin(y * 0.12 + i) * 0.8, y, main[1]);
  }
  for (let i = 0; i < width * 0.9; i++) {
    const x = chance(i, 41) * width;
    leaf(grid, x, height - chance(i, 42) * height * (0.13 + 0.05 * Math.sin(x * 0.05)), chance(i, 43) * 3.1, 5, 1.5, main, { dull, lit: false });
  }
  for (let i = 0; i < width / 8; i++) {
    const down = (chance(i, 3) + frame * (0.006 + 0.006 * chance(i, 2))) % 1;
    const sway = Math.sin(down * 15 + i);
    const x = ((chance(i, 1) * width + frame * 0.22 + sway * 7) % (width + 12)) - 6;
    leaf(grid, x, down * height * 1.2 - 6, sway * 1.1 + (i % 2) * 0.8, i % 3 ? 6 : 8, i % 3 ? 1.5 : 2.1, main, { dull, lit: i % 4 === 0 });
  }
};

/** Each scene, and the frame it stands still at. `ground` is the color under it until it is drawn, its tier's where there is none. */
export const scenes: Record<DecorationArt, { draw: Drawing; still: number; ground?: Rgb }> = {
  crown: { draw: aurora, still: 10 },
  laurel: { draw: fireworks, still: 20 },
  bolts: { draw: storm, still: 2 },
  stars: { draw: warp, still: 0 },
  flame: { draw: fire, still: 20 },
  leaves: { draw: falling, still: 20 },
  harvest: { draw: farmScenes.harvest, still: 20, ground: rgbOf(0.76, 0.09, 232) },
  blossom: { draw: farmScenes.blossom, still: 20, ground: rgbOf(0.84, 0.07, 330) },
  fireflies: { draw: farmScenes.fireflies, still: 20, ground: rgbOf(0.25, 0.06, 268) },
  snowfall: { draw: farmScenes.snowfall, still: 20, ground: rgbOf(0.62, 0.1, 300) },
  neon: { draw: futureScenes.neon, still: 20, ground: rgbOf(0.24, 0.13, 295) },
  drones: { draw: futureScenes.drones, still: 20, ground: rgbOf(0.25, 0.1, 285) },
  orbit: { draw: futureScenes.orbit, still: 20, ground: rgbOf(0.14, 0.05, 285) },
  code: { draw: futureScenes.code, still: 24, ground: rgbOf(0.13, 0.03, 165) },
  drip: { draw: legendScenes.drip, still: 20, ground: rgbOf(0.46, 0.19, 315) },
  arcade: { draw: legendScenes.arcade, still: 20, ground: rgbOf(0.5, 0.2, 310) },
  dragon: { draw: legendScenes.dragon, still: 20, ground: rgbOf(0.42, 0.16, 25) },
  train: { draw: railScenes.train, still: 20, ground: rgbOf(0.46, 0.14, 310) },
  daylight: { draw: dayScenes.daylight, still: 20, ground: rgbOf(0.8, 0.09, 45) },
  cat: { draw: companionScenes.cat, still: 20, ground: rgbOf(0.88, 0.05, 74) },
  ribbon: { draw: companionScenes.ribbon, still: 20, ground: rgbOf(0.87, 0.065, 358) },
  critters: { draw: companionScenes.critters, still: 20, ground: rgbOf(0.78, 0.09, 230) },
  otter: { draw: companionScenes.otter, still: 20, ground: rgbOf(0.76, 0.08, 230) },
};
