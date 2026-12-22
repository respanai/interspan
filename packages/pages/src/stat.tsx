import { Change } from "./change";
import type { GoodWhen } from "./change-of";
import { compact, exact, type ChartFormat } from "./chart-format";
import { Anchor } from "./link";
import { Sparkline } from "./sparkline";

/**
 * One number, or a word ("Async"), with its label, and how it moved against the period before. The change is green when it
 * is good and red when it is bad, which for costs, errors and latency means down: say so with `goodWhen="down"`. A rate
 * moves in points. With `href` the whole stat is one link.
 */
export function Stat(props: {
  label: string;
  /** Left out while loading: the label stays and the number's place is kept. */
  value: number | string | undefined;
  format?: ChartFormat;
  /** The same measure, the period before. null keeps its line while it is not known yet. */
  previous?: number | null;
  goodWhen?: GoodWhen;
  /** A few words under the number: "15 customers", "in 249B". */
  note?: string;
  /** The values that led here, drawn under the number. */
  trend?: readonly (number | null)[];
  /** Where the number comes from: the page with its rows. */
  href?: string;
}) {
  const { value, previous } = props;
  const format = props.format ?? "count";
  const isNumber = typeof value === "number";
  const isRate = format === "percent";
  const change = !isNumber || typeof previous !== "number" ? null : isRate ? value - previous : previous ? (value - previous) / Math.abs(previous) : null;
  const body = (
    <>
      <p className="interspan-stat-label">{props.label}</p>
      <p className="interspan-stat-value" data-words={typeof value === "string" ? "" : undefined} title={isNumber ? exact(value, format) : undefined}>
        {value === undefined ? "\u00a0" : isNumber ? compact(value, format) : value}
      </p>
      {previous !== undefined || props.note ? (
        <p className="interspan-stat-foot">
          <Change value={change} unit={isRate ? "points" : "percent"} goodWhen={props.goodWhen} />
          {props.note || change === null ? <span>{props.note ?? "\u00a0"}</span> : null}
        </p>
      ) : null}
      {props.trend ? <Sparkline values={props.trend} format={format} /> : null}
    </>
  );
  const isLoading = value === undefined || undefined;
  return props.href ? (
    <Anchor className="interspan-stat" href={props.href} aria-busy={isLoading}>
      {body}
    </Anchor>
  ) : (
    <div className="interspan-stat" aria-busy={isLoading}>
      {body}
    </div>
  );
}
