import { Avatar } from "./avatar";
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

/** One thing measured of two people, each from 0 to 100. null: not measured. Left out while loading. */
export type VersusRow = { name: string; own: number | null | undefined; other: number | null | undefined };
/** One of the two: their name, and their picture. */
export type VersusSide = { name: string; src?: string };

/**
 * Two people side by side, one line for each thing measured: their numbers at the ends, and bars that grow from the middle.
 * The higher number is in ink. Beside a RadarChart with `against`, in the same colors.
 */
export function Versus(props: {
  /** What is compared, for screen readers. */
  label: string;
  /** Who stands at the start, in blue. */
  own: VersusSide;
  /** Who stands at the end, in ink. */
  other: VersusSide;
  /** A line each, in order. */
  rows: readonly VersusRow[];
}) {
  const { own, other } = props;
  const words = (n: number | null | undefined) => (typeof n === "number" ? String(Math.round(n)) : say("Not counted"));
  const number = (n: number | null | undefined, against: number | null | undefined) => (
    <span className="interspan-versus-value" data-behind={flag(typeof n !== "number" || (typeof against === "number" && Math.round(n) < Math.round(against)))}>
      {typeof n === "number" ? Math.round(n) : n === null ? "—" : "\u00a0"}
    </span>
  );
  const bar = (n: number | null | undefined) => (
    <span className="interspan-versus-track">
      <span className="interspan-versus-fill" style={{ inlineSize: `${Math.min(100, Math.max(0, n ?? 0))}%` }} />
    </span>
  );
  return (
    <figure className="interspan-versus" aria-label={props.label}>
      <figcaption className="interspan-versus-heads">
        <Avatar {...own} showName />
        <Avatar {...other} showName />
      </figcaption>
      <ul className="interspan-versus-rows">
        {props.rows.map((row) => (
          <li key={row.name}>
            <span className="interspan-visually-hidden">{`${row.name}: ${own.name} ${words(row.own)}, ${other.name} ${words(row.other)}`}</span>
            <span className="interspan-versus-row" aria-hidden="true">
              {number(row.own, row.other)}
              <span className="interspan-meter-label">{row.name}</span>
              {number(row.other, row.own)}
              {bar(row.own)}
              {bar(row.other)}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Where something stands from 0 to 100, how far its next level is, and what takes it there. The step is the blue part of the bar. */
export function NextLevel(props: {
  /** What it is, in a word or two. */
  label: string;
  /** Where it stands. */
  value: number;
  /** The next level. */
  next: number;
  /** What takes it there, in a few words, with the amount now and then. */
  how: string;
}) {
  const at = (n: number) => `${Math.min(100, Math.max(0, n))}%`;
  return (
    <div className="interspan-next-level">
      <div className="interspan-meter-head">
        <span className="interspan-meter-label">{props.label}</span>
        <span className="interspan-versus-value">
          {Math.round(props.value)} → <span className="interspan-next-level-to">{Math.round(props.next)}</span>
        </span>
      </div>
      <div className="interspan-versus-track" aria-hidden="true">
        <span className="interspan-next-level-step" style={{ inlineSize: at(props.next) }} />
        <span className="interspan-next-level-fill" style={{ inlineSize: at(props.value) }} />
      </div>
      <p className="interspan-next-level-how">{props.how}</p>
    </div>
  );
}
