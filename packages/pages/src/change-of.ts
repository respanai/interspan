/** Which way is good news. */
export type GoodWhen = "up" | "down" | "neither";

/** A change as words, signed, with its meaning. */
export function changeOf(value: number, unit: "percent" | "points", goodWhen: GoodWhen) {
  const rounded = Math.round(value * 1000) / 10;
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  const size = Math.abs(rounded);
  // Past ten times over a percentage stops reading, and from almost nothing the multiple does too.
  const text = unit === "points" ? `${sign}${size} pts` : value >= 999 ? ">999×" : value >= 10 ? `${Math.round(1 + value)}×` : `${sign}${size}%`;
  const tone: "success" | "error" | undefined = rounded === 0 || goodWhen === "neither" ? undefined : rounded > 0 === (goodWhen === "up") ? "success" : "error";
  return { text, tone };
}
