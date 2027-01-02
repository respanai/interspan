// The drawing of a RadarChart, apart from any framework: six corners around a middle, from the top clockwise.

/** One of the six things measured. */
export type RadarPart = {
  /** What it is, in a word or two. It stands at its corner. */
  name: string;
  /** How far out it reaches, 0 to 100. null: not measured, which leaves the shape open there. Left out while loading. */
  value: number | null | undefined;
};
/** A chart of six: fewer say little as a shape, more can't be read. */
export type RadarParts = readonly [RadarPart, RadarPart, RadarPart, RadarPart, RadarPart, RadarPart];

export type RadarChartProps = {
  /** The six, from the top clockwise. Alike ones side by side make a shape that can be recognized. */
  data: RadarParts;
  /** What the chart is, for screen readers. */
  label: string;
  /** Whose shape it is, and what the dashed hexagon halfway out stands for. With `against`, `middle` is whose shape that is. */
  names: { own: string; middle: string };
  /** Someone else's six, in the same order: their shape is a line in ink, in place of the dashed hexagon. The numbers at the corners stay those of `data`. */
  against?: RadarParts;
  /** The name of the one chosen. */
  value?: string;
  /** Given, each name is a button. */
  onChange?: (name: string) => void;
};

export const RADAR_WIDTH = 173.2;
export const RADAR_HEIGHT = 200;
const SIDES = 6;

const corner = (i: number, value: number): readonly [number, number] => {
  const out = Math.min(100, Math.max(0, value));
  const turn = (i * 2 * Math.PI) / SIDES;
  return [Math.round((RADAR_WIDTH / 2 + out * Math.sin(turn)) * 10) / 10, Math.round((RADAR_HEIGHT / 2 - out * Math.cos(turn)) * 10) / 10];
};
const closed = (points: readonly (readonly [number, number])[]) => (points.length ? `M${points.map((p) => p.join(" ")).join("L")}Z` : "");
const ring = (value: number) => closed(Array.from({ length: SIDES }, (_, i) => corner(i, value)));

/** What never moves: the edge, the rings between, the line halfway out and the spokes. */
export const RADAR_FRAME = {
  edge: ring(100),
  rings: [25, 75].map(ring).join(""),
  middle: ring(50),
  spokes: [0, 1, 2].map((i) => `M${corner(i, 100).join(" ")}L${corner(i + 3, 100).join(" ")}`).join(""),
};

/** The shape: its field, its edge and a point at each corner measured. An edge runs only between two that are. */
export function radarShape(data: RadarParts) {
  const points = data.map((part, i) => (typeof part.value === "number" ? { name: part.name, at: corner(i, part.value) } : null));
  const known = points.filter((p) => p !== null);
  const edges = points.flatMap((p, i) => {
    const next = points[(i + 1) % SIDES];
    return p && next ? [`M${p.at.join(" ")}L${next.at.join(" ")}`] : [];
  });
  const field = known.length > 2 ? closed(known.map((p) => p.at)) : "";
  return { field, edge: known.length === SIDES ? field : edges.join(""), points: known };
}
