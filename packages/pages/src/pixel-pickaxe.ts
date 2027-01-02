import { chance, ramp, rgbOf, type Drawing, type Grid, type Rgb } from "./pixel-grid";
import { sparkle, stamp } from "./pixel-brush";

// The pickaxe on a Page's update button (update-button.tsx). It stands at the button's end beside a block of stone, breaks it
// in three blows, and a gem comes out. Then the next block drops in. Nothing else is drawn: the button's own fill shows.

const STONE = [
  "hhhhhm",
  "hmpmmd",
  "hmmmpd",
  "mmmmmd",
  "mpmmpd",
  "dddddd",
];
const SIZE = 6;
/** What each blow opens, over what the one before did. */
const CRACKS: [number, number][][] = [
  [[4, 0], [3, 1], [3, 2], [4, 3]],
  [[2, 3], [1, 3], [2, 4], [4, 4], [0, 2]],
];
const GEM = [
  ".lll.",
  "lwppq",
  ".ppq.",
  "..q..",
];
/** Cells the picture is wide, and how far it ends before the button does. A button no wider than it holds it in its middle. */
const WIDE = 14, IN = 2;
const wood = ramp(60, 0.11), pink = ramp(0, 0.19);
const ink: Record<string, Rgb> = {
  h: rgbOf(0.86, 0.02, 268), m: rgbOf(0.71, 0.03, 268), d: rgbOf(0.5, 0.05, 268),
  p: pink[4], l: pink[5], w: pink[6], q: pink[3],
};
const white = rgbOf(0.99, 0, 0), steel = rgbOf(0.83, 0.03, 268), crack = rgbOf(0.36, 0.06, 268);

/** One block, in frames: when each blow lands, and when the next block does. */
const LOOP = 58;
const BLOWS = [9, 19, 29] as const;
const DROPS = 46, LANDS = 50;
/** How far over the pickaxe is as a blow comes and goes, in degrees from lying toward the block. */
const SWING: Record<number, number> = { [-4]: 84, [-3]: 94, [-2]: 94, [-1]: 68, 0: 42, 1: 42, 2: 50, 3: 62 };
const RESTS = 72, AWAY = 88;

/** The pickaxe, held at its handle's end, `x` and `y`. */
function pickaxe(grid: Grid, x: number, y: number, degrees: number) {
  const turn = (degrees * Math.PI) / 180, cos = Math.cos(turn), sin = Math.sin(turn);
  for (let v = -14; v <= 6; v++) {
    for (let u = -14; u <= 8; u++) {
      // How far out along the handle the cell is, and how far to the side the blow goes to.
      const out = -u * cos - v * sin, side = -u * sin + v * cos;
      const bow = 9 - (side * side) / 7;
      if (Math.abs(side) <= 4.1 && out <= bow + 0.5 && out > bow - (Math.abs(side) > 3 ? 0.9 : 1.5)) grid.set(x + u, y + v, out > bow - 0.5 ? white : steel);
      else if (Math.abs(side) <= 0.62 && out >= -0.5 && out < 8) grid.set(x + u, y + v, out < 1.5 ? wood[3] : wood[4]);
    }
  }
}

const mine: Drawing = (grid, frame) => {
  const { width, height } = grid, at = frame % LOOP;
  const left = width <= WIDE + IN * 2 ? Math.floor((width - WIDE) / 2) : width - IN - WIDE;
  const floor = Math.floor((height + 12) / 2), top = floor - SIZE;
  const blows = BLOWS.filter((blow) => at >= blow).length, last = BLOWS[2];
  const block = (y: number) => stamp(grid, STONE, left, y, (mark) => ink[mark] ?? steel);
  if (at < last) {
    // A blow moves the block by a cell for a frame.
    const x = BLOWS.some((blow) => at === blow) ? -1 : 0;
    stamp(grid, STONE, left + x, top, (mark) => ink[mark] ?? steel);
    for (const cells of CRACKS.slice(0, blows)) for (const [u, v] of cells) grid.set(left + x + u, top + v, crack);
  } else if (at >= DROPS) block(at >= LANDS ? top : Math.round(top - (1 - ((at - DROPS) / (LANDS - DROPS)) ** 2) * (top + SIZE)));
  // The gem jumps out, hangs there and shines, and is taken.
  const out = at - last;
  if (out >= 0 && out < 15) {
    const y = top + 2 - Math.round(3 * Math.sin(Math.min(1, out / 5) * (Math.PI / 2)));
    stamp(grid, GEM, left, y, (mark) => ink[mark] ?? white);
    if (out > 5 && out < 12) sparkle(grid, left + 4, y, out === 8 || out === 9 ? 2 : 1, pink);
  }
  // What a blow knocks off flies up and falls, farther after the last.
  BLOWS.forEach((blow, i) => {
    const t = at - blow, isLast = i === 2;
    if (t < 0 || t > 16) return;
    for (let k = 0; k < (isLast ? 16 : 4); k++) {
      const vx = isLast ? 0.9 - chance(k, 3, i) * 3.4 : -0.3 - chance(k, 3, i) * 0.9, vy = -0.5 - chance(k, 5, i) * 1.2;
      const x = left + (isLast ? chance(k, 7) * SIZE : 4) + vx * t, y = top + (isLast ? chance(k, 9) * 4 : 0) + vy * t + 0.13 * t * t;
      grid.set(x, y, ink[k % 4 === 0 ? "p" : k % 3 === 0 ? "h" : "m"] ?? steel);
    }
  });
  const from = BLOWS.map((blow) => at - blow).find((t) => t >= -4 && t <= 3);
  pickaxe(grid, left + WIDE - 2, floor - 2, (from === undefined ? undefined : SWING[from]) ?? (out > 3 && out < 15 ? AWAY : RESTS));
};

export const updatePickaxe = { draw: mine, still: 0, loop: LOOP };
