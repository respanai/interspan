// Pixel pictures, 16 by 16: an Award's, and what hangs on an Avatar. d the edge, b the body, l the light, a dot nothing.

const shades = { d: "edge", b: "body", l: "light" } as const;

/** How hard it was to earn, which is its color. Each is plainly worth more than the last: common a dull brown, rare blue, epic purple over pink. */
export type AwardTier = "common" | "rare" | "epic";

/** One path: a shade and, in a picture of many colors, which of them. */
export type PixelPath = { shade: (typeof shades)[keyof typeof shades]; band?: number; d: string };

/** Which of its tier's colors a pixel takes: epic turns halfway down what is drawn. */
function bandOf(rows: string[], tier: AwardTier | undefined, y: number) {
  if (tier !== "epic") return undefined;
  const drawn = rows.flatMap((row, i) => (/[dbl]/.test(row) ? [i] : []));
  return y * 2 < drawn[0]! + drawn.at(-1)! + 1 ? 0 : 1;
}

const drawn = new Map<string[], Map<AwardTier | undefined, PixelPath[]>>();
/** A picture as one path a shade and color, each run of equal pixels a bar of its own. A picture is worked out once. */
export function pixelPaths(rows: string[], tier?: AwardTier) {
  const known = drawn.get(rows) ?? new Map<AwardTier | undefined, PixelPath[]>();
  drawn.set(rows, known);
  const made = known.get(tier);
  if (made) return made;
  const paths = new Map<string, PixelPath>();
  rows.forEach((row, y) => {
    const band = bandOf(rows, tier, y);
    for (let x = 0; x < row.length; ) {
      const key = row[x] as keyof typeof shades;
      const start = x;
      while (x < row.length && row[x] === key) x++;
      if (!shades[key]) continue;
      const name = `${key}${band ?? ""}`;
      const path = paths.get(name) ?? { shade: shades[key], band, d: "" };
      path.d += `M${start} ${y}h${x - start}v1h-${x - start}z`;
      paths.set(name, path);
    }
  });
  const all = [...paths.values()];
  known.set(tier, all);
  return all;
}

/** How many times each level takes. */
const LEVELS = [1, 5, 15];
/** The level a count is at, 0 before the first, and the count that takes the next. At the top it is the top's own. */
export function awardLevel(count: number) {
  const level = LEVELS.filter((n) => count >= n).length;
  const goal = LEVELS[Math.max(level, 1)] ?? LEVELS[LEVELS.length - 1]!;
  return { level, goal, filled: Math.min(count, goal), top: level === LEVELS.length };
}
