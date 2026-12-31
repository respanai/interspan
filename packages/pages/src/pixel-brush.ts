import { dither, step, type Grid, type Ramp, type Rgb } from "./pixel-grid";

// What the pixel pictures share: the line round a face, stamps, sparkles, discs, lines and skies.

export const DECORATION_CELLS = 48;
export const START = 8, END = 40;

/** A place on the line round the face, by how far along it is: 32 cells to a side, from the top left with the clock. */
export function rim(at: number): [number, number] {
  const k = ((at % 128) + 128) % 128;
  const u = k % 32;
  return k < 32 ? [START + u, START - 1] : k < 64 ? [END, START + u] : k < 96 ? [END - 1 - u, END] : [START - 1, END - 1 - u];
}
export function stamp(grid: Grid, rows: string[], x0: number, y0: number, colorOf: (mark: string, x: number, y: number) => Rgb) {
  rows.forEach((row, y) => [...row].forEach((mark, x) => mark !== "." && grid.set(x0 + x, y0 + y, colorOf(mark, x, y))));
}
export function sparkle(grid: Grid, x: number, y: number, size: number, of: Ramp) {
  grid.set(x, y, of[6]);
  for (let far = 1; far <= size; far++) for (const [a, b] of [[far, 0], [-far, 0], [0, far], [0, -far]] as const) grid.set(x + a, y + b, step(of, 6 - far));
}
/** A disc lit from its upper left, from `of[least]` at its lower edge. */
export function ball(grid: Grid, x0: number, y0: number, radius: number, of: Ramp, least = 2, most = 5) {
  for (let v = -Math.ceil(radius); v <= radius; v++) {
    for (let u = -Math.ceil(radius); u <= radius; u++) {
      const far = Math.hypot(u, v) / radius;
      if (far > 1) continue;
      const light = 0.5 - (u + v) / radius / 2.8 - far * far * 0.25;
      grid.set(x0 + u, y0 + v, step(of, least + light * (most - least + 1) + dither(x0 + u, y0 + v) - 0.5, most));
    }
  }
}
/** A disc of one color. */
export function disc(grid: Grid, x0: number, y0: number, radius: number, color: Rgb) {
  for (let v = -Math.ceil(radius); v <= radius; v++) for (let u = -Math.ceil(radius); u <= radius; u++) if (u * u + v * v <= radius * radius + 0.3) grid.set(x0 + u, y0 + v, color);
}
export function box(grid: Grid, x0: number, y0: number, width: number, height: number, color: Rgb) {
  for (let v = 0; v < height; v++) for (let u = 0; u < width; u++) grid.set(x0 + u, y0 + v, color);
}
/** From the first color at the top to the last at `bottom`, mixed cell by cell in between. */
export function sky(grid: Grid, colors: Rgb[], bottom = grid.height) {
  for (let y = 0; y < bottom; y++) {
    for (let x = 0; x < grid.width; x++) {
      const at = (y / bottom) * (colors.length - 1) + dither(x, y) - 0.5;
      grid.set(x, y, colors[Math.max(0, Math.min(colors.length - 1, Math.round(at)))] ?? [0, 0, 0]);
    }
  }
}
/** Ground under a line that rises and falls. */
export function ground(grid: Grid, top: (x: number) => number, colorOf: (x: number, y: number, down: number) => Rgb) {
  for (let x = 0; x < grid.width; x++) {
    const from = Math.floor(top(x));
    for (let y = Math.max(0, from); y < grid.height; y++) grid.set(x, y, colorOf(x, y, y - from));
  }
}
/** Whether a cell is outside the face, where most of what hangs on it stays. */
export const isOutside = (x: number, y: number) => x < START || y < START || x >= END || y >= END;
