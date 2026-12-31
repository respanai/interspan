// Pixel pictures, 16 by 16: an Award's, and what hangs on an Avatar. d the edge, b the body, l the light, a dot nothing.

const shades = { d: "edge", b: "body", l: "light" } as const;

/** How hard it was to earn, which is its color. Each is plainly worth more than the last: common a dull brown, rare blue, epic purple over pink, legendary all of them and teal in bands. */
export type AwardTier = "common" | "rare" | "epic" | "legendary";

/** One path: a shade and, in a picture of many colors, which of them. */
export type PixelPath = { shade: (typeof shades)[keyof typeof shades]; band?: number; d: string };

/** The three bands of what is legendary, corner to corner: 0 pink, 1 purple, 2 teal. A Heatmap's best cells take them too. */
export const legendaryBand = (x: number, y: number) => Math.floor((x + y) / 3) % 3;

/** Which of its tier's colors a pixel takes. A legendary edge is ink all round, so the shape holds at the smallest size. */
function bandOf(rows: string[], tier: AwardTier | undefined, key: string, x: number, y: number) {
  if (tier === "epic") {
    const drawn = rows.flatMap((row, i) => (/[dbl]/.test(row) ? [i] : []));
    return y * 2 < drawn[0]! + drawn.at(-1)! + 1 ? 0 : 1;
  }
  return tier === "legendary" && key !== "d" ? legendaryBand(x, y) : undefined;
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
    for (let x = 0; x < row.length; ) {
      const key = row[x] as keyof typeof shades;
      const band = bandOf(rows, tier, key, x, y);
      const start = x;
      while (x < row.length && row[x] === key && bandOf(rows, tier, key, x, y) === band) x++;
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

const painted = new Map<string[], { fill: string; d: string }[]>();
/** A picture in colors of its own as one path a color. `colors` says which each letter is. */
export function paintedPaths(rows: string[], colors: Record<string, string>) {
  const known = painted.get(rows);
  if (known) return known;
  const made = Object.entries(colors).map(([key, fill]) => ({
    fill,
    d: rows.flatMap((row, y) => [...row.matchAll(new RegExp(`${key}+`, "g"))].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`)).join(""),
  }));
  painted.set(rows, made);
  return made;
}

/** How many times each level takes. */
const LEVELS = [1, 5, 15];
/** The level a count is at, 0 before the first, and the count that takes the next. At the top it is the top's own. */
export function awardLevel(count: number) {
  const level = LEVELS.filter((n) => count >= n).length;
  const goal = LEVELS[Math.max(level, 1)] ?? LEVELS[LEVELS.length - 1]!;
  return { level, goal, filled: Math.min(count, goal), top: level === LEVELS.length };
}
