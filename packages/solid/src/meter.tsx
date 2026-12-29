import type { JSX } from "solid-js";
import { compact, type ChartFormat } from "./chart-format";
import { Keyed } from "./keyed";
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
  /** What the numbers are, which says how they are written. */
  format?: ChartFormat;
}) {
  const format = () => props.format ?? "count";
  const share = () => (props.max > 0 ? props.value / props.max : props.value > 0 ? 1 : 0);
  const tone = () => (share() >= 1 ? "error" : share() >= 0.8 ? "warning" : undefined);
  return (
    <div class="interspan-meter" data-tone={tone()}>
      <div class="interspan-meter-head">
        <span class="interspan-meter-label">{props.label}</span>
        <span class="interspan-meter-value">
          {compact(props.value, format())} of {compact(props.max, format())}
        </span>
      </div>
      <div
        class="interspan-meter-track"
        role="meter"
        aria-label={props.label}
        aria-valuemin={0}
        aria-valuemax={props.max}
        aria-valuenow={Math.min(props.value, props.max)}
        aria-valuetext={say("{value} of {max}", { value: compact(props.value, format()), max: compact(props.max, format()) })}
      >
        <span class="interspan-meter-fill" style={{ "inline-size": `${Math.min(1, Math.max(0, share())) * 100}%` }} />
      </div>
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
  const whole = () => (props.of > 0 ? Math.max(0, props.value / props.of) : 0);
  const part = () => Math.min(1, whole());
  return (
    <span class="interspan-share" data-tone={props.goal ? (whole() >= 1 ? "success" : "warning") : undefined}>
      <span class="interspan-share-value">{part() > 0 && part() < 0.005 ? "<1%" : `${Math.round((props.goal ? whole() : part()) * 100)}%`}</span>
      <span class="interspan-share-bar" aria-hidden="true">
        <span class="interspan-share-fill" style={{ "inline-size": `${part() * 100}%` }} />
      </span>
    </span>
  );
}

export type AgainstItem = {
  /** What is measured: "Length". */
  name: string;
  value: number;
  /** The same measure of the usual one. */
  usual: number;
  /** The usual one in words, with its unit: "1:40:00", "$0.56". */
  label: string;
};

/** How many times the usual, in words. Within 5 percent it is the usual. */
function timesOf(item: AgainstItem) {
  const times = item.usual > 0 ? item.value / item.usual : 0;
  if (Math.abs(times - 1) < 0.05) return say("The usual {usual}", { usual: item.label });
  const shown = times < 0.1 ? "<0.1" : times < 10 ? String(Math.round(times * 10) / 10) : String(Math.round(times));
  return say("{times} the usual {usual}", { times: `${shown}×`, usual: item.label });
}

/** The longest bar's end, in times the usual. At least twice, so the usual never stands past the middle. */
const reachOf = (items: readonly AgainstItem[]) => Math.max(2, ...items.map((item) => (item.usual > 0 ? item.value / item.usual : 0)));

/**
 * One thing against the usual one, a bar for each measure. The usual stands at one place in all of them, as a line, so a
 * bar past it says at once which measure is out of the ordinary. Neither side is good or bad, so nothing takes a color.
 */
export function Against(props: {
  /** One to four measures, the one that explains most first. */
  items: readonly AgainstItem[];
}): JSX.Element {
  const reach = () => reachOf(props.items);
  return (
    <dl class="interspan-against">
      <Keyed each={props.items} by={(item) => item.name}>
        {(item) => (
          <div>
            <dt>{item().name}</dt>
            <dd>{timesOf(item())}</dd>
            <dd class="interspan-against-track" aria-hidden="true">
              <span class="interspan-against-fill" style={{ "inline-size": `${((item().usual > 0 ? item().value / item().usual : 0) / reach()) * 100}%` }} />
              <span class="interspan-against-usual" style={{ "inset-inline-start": `${100 / reach()}%` }} />
            </dd>
          </div>
        )}
      </Keyed>
    </dl>
  );
}
