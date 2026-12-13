import type { ChartTone } from "./chart-format";

/**
 * A trend in the space of a word: no axes, no numbers. It fills the width it is given, at the sparkline height.
 * With a `label` it is an image that names its trend; without one it is decoration, and the text beside it carries the numbers.
 */
export function Sparkline(props: { values: readonly (number | null)[]; tone?: ChartTone; label?: string }) {
  const known = props.values.filter((v): v is number => v !== null);
  if (known.length < 2) return <span className="interspan-sparkline" aria-hidden="true" />;
  const lo = Math.min(...known);
  const hi = Math.max(...known);
  const width = 100;
  const height = 24;
  const last = props.values.length - 1;
  let d = "";
  let open = false;
  props.values.forEach((v, i) => {
    if (v === null) {
      open = false;
      return;
    }
    const x = (i / last) * width;
    // A flat trend sits in the middle; otherwise the lowest value is the bottom and the highest the top.
    const y = hi === lo ? height / 2 : height - ((v - lo) / (hi - lo)) * height;
    d += `${open ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
    open = true;
  });
  return (
    <svg
      className="interspan-sparkline"
      data-tone={props.tone}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <path d={d} />
    </svg>
  );
}
