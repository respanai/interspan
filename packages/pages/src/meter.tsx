import { compact, type ChartFormat } from "./chart-format";
import { flag } from "./flag";
import { say } from "./words";

/**
 * How much of a limit is used: a budget, a quota, a plan. The bar turns orange at 80 percent and red at the limit.
 */
export function Meter(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** How much is used. */
  value: number;
  /** The limit. */
  max: number;
  /** What the numbers are, which says how they are written. A percent of 1 reads "42% used". */
  format?: ChartFormat;
  /**
   * For a limit that starts over: `at` is where an even use would stand by now, a mark on the bar, and `says` what follows
   * from it, at the end of the line under the bar. `isOver` turns the bar and the words orange: used up before it starts over.
   */
  pace?: { at: number; says: string; isOver?: boolean };
  /** The line under the bar: when the limit starts over. */
  note?: string;
}) {
  const format = props.format ?? "count";
  const share = props.max > 0 ? props.value / props.max : props.value > 0 ? 1 : 0;
  const tone = share >= 1 ? "error" : share >= 0.8 || props.pace?.isOver ? "warning" : undefined;
  const value = compact(props.value, format);
  const max = compact(props.max, format);
  const isWhole = format === "percent" && props.max === 1;
  const mark = props.pace && props.max > 0 ? Math.min(1, Math.max(0, props.pace.at / props.max)) : undefined;
  return (
    <div className="interspan-meter" data-tone={tone}>
      <div className="interspan-meter-head">
        <span className="interspan-meter-label">{props.label}</span>
        <span className="interspan-meter-value">
          {isWhole ? say("{value} used", { value }) : `${value} of ${max}`}
        </span>
      </div>
      <div
        className="interspan-meter-track"
        role="meter"
        aria-label={props.label}
        aria-valuemin={0}
        aria-valuemax={props.max}
        aria-valuenow={Math.min(props.value, props.max)}
        aria-valuetext={isWhole ? say("{value} used", { value }) : say("{value} of {max}", { value, max })}
      >
        <span className="interspan-meter-fill" style={{ inlineSize: `${Math.min(1, Math.max(0, share)) * 100}%` }} />
        {mark === undefined ? null : <span className="interspan-meter-mark" style={{ insetInlineStart: `${mark * 100}%` }} />}
      </div>
      {props.note || props.pace ? (
        <div className="interspan-meter-foot">
          {props.note ? <span>{props.note}</span> : null}
          {props.pace ? (
            <span className="interspan-meter-pace" data-over={flag(props.pace.isOver)}>
              {props.pace.says}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * A row's part of the whole, for a cell of a Table: the percent, then a bar. A part too small to round to one reads "<1%".
 * With `goal`, the whole is a goal and not a total: the percent goes past 100, and the bar is green once it is reached and
 * orange before.
 */
export function Share(props: {
  /** This row's part. */
  value: number;
  /** The whole. */
  of: number;
  /** The whole is a goal: it can go past 100%. */
  goal?: boolean;
}) {
  const whole = props.of > 0 ? Math.max(0, props.value / props.of) : 0;
  const part = Math.min(1, whole);
  return (
    <span className="interspan-share" data-tone={props.goal ? (whole >= 1 ? "success" : "warning") : undefined}>
      <span className="interspan-share-value">{part > 0 && part < 0.005 ? "<1%" : `${Math.round((props.goal ? whole : part) * 100)}%`}</span>
      <span className="interspan-share-bar" aria-hidden="true">
        <span className="interspan-share-fill" style={{ inlineSize: `${part * 100}%` }} />
      </span>
    </span>
  );
}
