import { compact, exact, type ChartFormat } from "./chart-format";
import { Sparkline } from "./sparkline";

/**
 * One number with its label, and how it moved against the period before. The change is green when it is good and red when it is bad,
 * which for costs, errors and latency means down: say so with `goodWhen="down"`.
 */
export function Stat(props: {
  label: string;
  /** Left out while loading: the label stays and the number's place is kept. */
  value: number | undefined;
  format?: ChartFormat;
  /** The same measure, the period before. */
  previous?: number;
  goodWhen?: "up" | "down";
  /** The values that led here, drawn under the number. */
  trend?: readonly (number | null)[];
}) {
  const format = props.format ?? "count";
  const change = props.value !== undefined && props.previous ? (props.value - props.previous) / Math.abs(props.previous) : null;
  const rounded = change === null ? null : Math.round(change * 1000) / 10;
  const tone = rounded === null || rounded === 0 ? undefined : (rounded > 0) === ((props.goodWhen ?? "up") === "up") ? "success" : "error";
  return (
    <div className="interspan-stat">
      <p className="interspan-stat-label">{props.label}</p>
      <p className="interspan-stat-value" title={props.value === undefined ? undefined : exact(props.value, format)}>
        {props.value === undefined ? " " : compact(props.value, format)}
      </p>
      {props.previous !== undefined ? (
        <p className="interspan-stat-change" data-tone={tone}>
          {rounded === null ? " " : `${rounded > 0 ? "+" : rounded < 0 ? "−" : ""}${Math.abs(rounded)}%`}
          <span className="interspan-visually-hidden"> against the period before</span>
        </p>
      ) : null}
      {props.trend ? <Sparkline values={props.trend} format={format} /> : null}
    </div>
  );
}
