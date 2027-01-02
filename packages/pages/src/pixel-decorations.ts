import type { DecorationArt } from "./decoration-art";
import { DECORATION_CELLS, END, rim, sparkle, stamp, START } from "./pixel-brush";
import { farmDecorations } from "./pixel-farm";
import { futureDecorations } from "./pixel-future";
import { legendDecorations } from "./pixel-legend";
import { dayDecorations } from "./pixel-day";
import { railDecorations } from "./pixel-rail";
import { companionDecorations } from "./pixel-companions";
import { chance, flame, leaf, step, type Drawing, type Ramp } from "./pixel-grid";

// What hangs on an Avatar at the size of a profile: 48 by 48 cells, the face its middle 32. The small ones are in decoration-art.ts.
// Those here are in their tier's colors. The ones in colors of their own are in pixel-farm.ts, pixel-future.ts, pixel-legend.ts, pixel-rail.ts and pixel-companions.ts.

const CROWN = [
  "..............dd..............",
  "......dd.....dlld.....dd......",
  "dd...dlbd....dbbd....dlbd...dd",
  "dld..dbbd...dlbbbd...dbbd..dld",
  "dbbd..dd....dlbbbd....dd..dbbd",
  ".dbbd.dbd..dlbbbbbd..dbd.dbbd.",
  ".dlbbddbbd.dlbbbbbd.dbbddbbbd.",
  ".dlbbbdbbbddlbbbbbddbbbdbbbbd.",
  ".dlbbbbbbbbbbbbbbbbbbbbbbbbbd.",
  ".dlbbbbbbbbbbbbbbbbbbbbbbbbbd.",
  ".dddddddddddddddddddddddddddd.",
  ".dlbbttbbbbbbppppbbbbbbttbbbd.",
  ".dlbbttbbbbbbppppbbbbbbttbbbd.",
  ".dddddddddddddddddddddddddddd.",
];
const crown: Drawing = (grid, frame, { main, second, third }) => {
  const shine = (frame % 46) * 1.6 - 8;
  stamp(grid, CROWN, 9, Math.floor(frame / 3) % 6 < 3 ? 0 : -1, (mark, x, y) => {
    const isShining = Math.abs(x + y * 0.6 - shine) < 1.6;
    if (mark === "d") return main[1];
    if (mark === "t") return third[isShining ? 6 : 4];
    if (mark === "p") return third[isShining || (frame >> 2) % 6 === 0 ? 6 : 5];
    return (y / 13 < 0.4 ? main : second)[isShining ? 6 : mark === "l" ? 6 : 4];
  });
  for (let i = 0; i < 6; i++) {
    const age = (frame / 26 + i / 6) % 1, turn = Math.floor(frame / 26 + i / 6);
    const [x, y] = rim(chance(i, turn) * 128);
    const size = age < 0.2 || age > 0.8 ? 0 : age < 0.35 || age > 0.65 ? 1 : 2;
    sparkle(grid, x + (chance(i, turn, 2) - 0.5) * 4, y + (chance(i, turn, 3) - 0.5) * 3, size, [second, third, main][i % 3] ?? main);
  }
};

const laurel: Drawing = (grid, frame, { main, second, dull }) => {
  const sweep = ((frame % 44) / 44) * 1.6 - 0.15;
  for (const side of [-1, 1]) {
    for (let i = 8; i >= 0; i--) {
      const up = i / 8;
      const angle = 1.5708 + side * (0.16 + up * 2.3), out = 1.02 + 0.06 * Math.cos(angle * 4);
      const cos = Math.cos(angle), sin = Math.sin(angle);
      const x = 24 + cos * 19.2 * out, y = 24.5 + sin * 18.6 * out;
      const of = up < 0.42 ? second : main, lit = Math.abs(up - sweep) < 0.1;
      const along = angle + side * 1.5708, sway = Math.sin(frame / 8 + i * 0.8) * 0.1;
      leaf(grid, x + cos * 1.6, y + sin * 1.6, along - side * 0.62 + sway, 8, 1.9, of, { dull, lit });
      if (i % 2 === 0) leaf(grid, x - cos * 1.2, y - sin * 1.2, along + side * 0.5 - sway, 7, 1.5, of, { dull, lit });
    }
  }
  sparkle(grid, 24, 43, (frame >> 2) % 7 < 2 ? 2 : 1, second);
};

const BOLT = [
  "......ddddd",
  "....ddlbbd.",
  "...dllbbd..",
  "..dllbbd...",
  ".dllbbd....",
  "dllbbbdddd.",
  "ddddlbbbbd.",
  "...dlbbdd..",
  "..dlbbd....",
  "..dlbd.....",
  ".dlbd......",
  ".dbd.......",
  ".dd........",
];
/** Two bolts, and two sparks that run round the face. */
const bolts: Drawing = (grid, frame, { main, second }) => {
  const shake = Math.floor(frame / 3);
  [main, second].forEach((of, a) => {
    const start = frame * 2.6 + a * 64;
    let last: [number, number] | undefined;
    for (let j = 0; j < 34; j++) {
      const [x, y] = rim(start + j);
      const at = (Math.floor(start + j) % 128 + 128) % 128;
      const isUpright = (at >= 32 && at < 64) || at >= 96;
      const off = ([0, 1, 2, 1, 0, -1, -2, -1][(j + shake * 3) % 8] ?? 0) * (chance(j >> 2, shake, a) > 0.35 ? 1 : 0.4);
      const next: [number, number] = [x + (isUpright ? off : 0), y + (isUpright ? 0 : off)];
      if (last) {
        const [fromX, fromY] = last;
        const count = Math.max(1, Math.ceil(Math.max(Math.abs(next[0] - fromX), Math.abs(next[1] - fromY))));
        const [aside, under] = isUpright ? [1, 0] : [0, 1];
        for (let q = 0; q <= count; q++) {
          const px = fromX + ((next[0] - fromX) * q) / count, py = fromY + ((next[1] - fromY) * q) / count;
          grid.set(px + aside, py + under, of[3]);
          grid.set(px - aside, py - under, of[2]);
          grid.set(px, py, of[j < 4 ? 3 : j > 28 ? 6 : 5]);
        }
      }
      last = next;
    }
  });
  const colorIn = (of: Ramp, isLit: boolean) => (mark: string) => of[mark === "d" ? 1 : isLit ? 6 : mark === "l" ? 5 : 3];
  stamp(grid, BOLT, 1, 0, colorIn(main, frame % 19 < 2));
  stamp(grid, BOLT, 37, 34, colorIn(second, (frame + 9) % 19 < 2));
};

const STAR = [["..d..", ".dld.", "dlllbd", ".dbd.", "..d.."], ["...d...", "..dld..", "ddlllbd", "dllllbd", ".dllbd.", ".dlbbd.", ".dd.dd."]] as const;
/** Four stars that run round the face, each with a tail. */
const stars: Drawing = (grid, frame, { main }) => {
  for (let i = 0; i < 4; i++) {
    const head = frame * 1.15 + i * 32;
    for (let j = 12; j > 0; j--) {
      const [x, y] = rim(head - j);
      const isLevel = y < START || y >= END;
      grid.set(x, y, step(main, Math.max(1, 5 - Math.floor(j / 3))));
      if (j < 6) grid.set(x + (isLevel ? 0 : Math.sign(x - 24)), y + (isLevel ? Math.sign(y - 24) : 0), step(main, Math.max(2, 4 - (j >> 1))));
    }
    const [x, y] = rim(head);
    const size = i % 2 === 0 ? 3 : 2;
    stamp(grid, [...STAR[size === 3 ? 1 : 0]], x - size, y - size, (mark) => main[mark === "d" ? 1 : mark === "l" ? (((frame >> 2) + i) % 5 === 0 ? 6 : 5) : 3]);
  }
};

const fire: Drawing = (grid, frame, { main }) => {
  for (let y = 0; y < DECORATION_CELLS; y++) {
    for (let x = 0; x < DECORATION_CELLS; x++) {
      const out = x < START ? START - x : x >= END ? x - END + 1 : 0;
      const inside = Math.min(x - START, END - 1 - x);
      const corner = Math.max(0, Math.abs(x - 23.5) - 15) * 0.62;
      if (y > 45 - corner * corner * 0.16) continue;
      const side = out ? 1 : Math.max(0, 1 - inside / 5);
      const height = side > 0 ? 14 + 26 * side * (out > 5 ? 0.35 : out > 3 ? 0.7 : 1) : 14;
      let heat = flame(x + (x > 24 ? 40 : 0), 45 - y, height, frame, 7);
      if (!out && y < END - 5) heat -= 0.12 + (inside > 3 ? 1 : 0);
      if (y >= END - 5 && y < END && !out) heat -= (0.22 * (END - y)) / 3;
      if (heat > 0.05) grid.set(x, y, step(main, 1 + Math.floor(heat * 4.9), 5));
    }
  }
  for (let i = 0; i < 8; i++) {
    const age = (chance(i, 1) + frame / (20 + 14 * chance(i, 2))) % 1;
    grid.set((i & 1 ? 4 : 43) + Math.sin(age * 8 + i) * 2.5, 38 - age * 38, main[age < 0.5 ? 5 : 4]);
  }
};

const leaves: Drawing = (grid, frame, { main, dull }) => {
  for (let i = 0; i < 8; i++) {
    const u = i / 7, odd = i & 1, sway = Math.sin(frame / 9 + i * 0.9) * 0.12;
    leaf(grid, 43 - u * 20, 6 + u * 3 + u * u * 3 - odd * 3.5, (odd ? 0.6 : 2.5) + sway, 8, 1.9, main, { dull, lit: i % 3 === 0 });
    leaf(grid, 5 + u * 20, 42 - u * 2 - (1 - u) * 2 + odd * 2.5, (odd ? -0.5 : -2.5) + sway, 8, 1.9, main, { dull, lit: i % 3 === 1 });
  }
  for (let i = 0; i < 3; i++) {
    const down = (frame / 60 + i / 3) % 1, sway = Math.sin(down * 12 + i);
    leaf(grid, (i === 1 ? 4 : 43) + sway * 2.5, 9 + down * 34, sway * 1.2, 6, 1.4, main, { dull, lit: true });
  }
};

/** Draws in bands across, nine cells wide as three are on a small one, where the colors are banded. */
const banded = (draw: Drawing): Drawing => (grid, frame, colors) => {
  if (!colors.bands) return draw(grid, frame, colors);
  colors.bands.forEach((of, band, all) => {
    const isIn = (x: number, y: number) => Math.floor((Math.floor(x) + Math.floor(y)) / 9) % all.length === band;
    draw({ ...grid, set: (x, y, color) => isIn(x, y) && grid.set(x, y, color) }, frame, { main: of, second: of, third: of, dull: false });
  });
};

/** Each decoration, and the frame it stands still at. */
export const decorations: Record<DecorationArt, { draw: Drawing; still: number }> = {
  crown: { draw: banded(crown), still: 48 },
  laurel: { draw: banded(laurel), still: 0 },
  bolts: { draw: banded(bolts), still: 8 },
  stars: { draw: banded(stars), still: 0 },
  flame: { draw: banded(fire), still: 24 },
  leaves: { draw: banded(leaves), still: 16 },
  harvest: { draw: farmDecorations.harvest, still: 8 },
  blossom: { draw: farmDecorations.blossom, still: 12 },
  fireflies: { draw: farmDecorations.fireflies, still: 12 },
  snowfall: { draw: farmDecorations.snowfall, still: 12 },
  neon: { draw: futureDecorations.neon, still: 12 },
  drones: { draw: futureDecorations.drones, still: 12 },
  orbit: { draw: futureDecorations.orbit, still: 12 },
  code: { draw: futureDecorations.code, still: 25 },
  drip: { draw: legendDecorations.drip, still: 0 },
  arcade: { draw: legendDecorations.arcade, still: 25 },
  dragon: { draw: legendDecorations.dragon, still: 12 },
  train: { draw: railDecorations.train, still: 6 },
  daylight: { draw: dayDecorations.daylight, still: 40 },
  cat: { draw: companionDecorations.cat, still: 12 },
  ribbon: { draw: companionDecorations.ribbon, still: 12 },
  critters: { draw: companionDecorations.critters, still: 12 },
  otter: { draw: companionDecorations.otter, still: 12 },
};
