import { chance, ramp, rgbOf, type Drawing, type Rgb } from "./pixel-grid";
import { stamp } from "./pixel-brush";

// The rocket on a Page's update button (update-button.tsx). It stands at the button's end, lifts off, leaves through the top
// and comes back up from below, while stars fall past. Nothing is drawn where there is sky: the button's own fill shows.

const ROCKET = [
  "....w....",
  "...wwg...",
  "..wwwwg..",
  "..wwwwg..",
  "..wbbbg..",
  "..wbbbg..",
  "..wwwwg..",
  ".rwwwwgr.",
  "rrwwwwgrr",
  "rr.ddd.rr",
];
const WIDE = 9, TALL = 10;
/** Cells from the button's end to the rocket's middle. A button no wider than twice that holds it in its middle. */
const IN = 9;
const red = ramp(5, 0.2), fire = ramp(55, 0.17);
const ink: Record<string, Rgb> = { w: rgbOf(0.99, 0, 0), g: rgbOf(0.84, 0.03, 268), b: rgbOf(0.45, 0.16, 268), d: rgbOf(0.35, 0.05, 268), r: red[4] };
const near = rgbOf(0.88, 0.06, 268), far = rgbOf(0.7, 0.13, 268);

/** One flight, in frames. */
const LOOP = 58;
const SHAKES = 8, LEFT = 20, BACK = 26, STANDS = 42;

const rocket: Drawing = (grid, frame) => {
  const { width, height } = grid, at = frame % LOOP;
  const stand = Math.floor((height - TALL - 3) / 2);
  const isUp = at >= SHAKES && at < STANDS;
  for (let i = 0; i < Math.ceil((width * height) / 70); i++) {
    const isNear = i % 3 === 0;
    const y = (chance(i, 7) * height + frame * (isNear ? 0.5 : 0.25)) % height;
    grid.set(chance(i, 3) * width, y, isNear ? near : far);
    if (isUp && isNear) grid.set(chance(i, 3) * width, y - 1, far);
  }
  const below = height + 1;
  const top =
    at < SHAKES ? stand
    : at < LEFT ? stand - ((at - SHAKES) / (LEFT - SHAKES)) ** 2 * (stand + TALL + 5)
    : at < BACK ? -2 * TALL
    : at < STANDS ? stand + (1 - (at - BACK) / (STANDS - BACK)) ** 2 * (below - stand)
    : stand;
  const middle = width <= IN * 2 ? Math.floor(width / 2) : width - IN;
  const left = middle - Math.floor(WIDE / 2) + (at > 0 && at < SHAKES ? (at % 2) : 0), y = Math.round(top);
  const long = at === 0 ? 2 : isUp ? 5 : 2 + (frame % 2);
  for (let down = 0; down < long; down++) {
    const wide = down < long - 2 ? 1 : 0;
    for (let x = -wide; x <= wide; x++) grid.set(left + 4 + x, y + TALL + down, x === 0 && down < 2 ? fire[6] : fire[down < long - 1 ? 4 : 3]);
  }
  stamp(grid, ROCKET, left, y, (mark) => ink[mark] ?? near);
};

export const updateRocket = { draw: rocket, still: 0, loop: LOOP };
