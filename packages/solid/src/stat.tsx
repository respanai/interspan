import { Show, type JSX } from "solid-js";
import { Amount } from "./amount";
import { Change } from "./change";
import type { GoodWhen } from "./change-of";
import type { ChartFormat } from "./chart-format";
import { flag } from "./flag";
import { Anchor } from "./link";
import { Sparkline } from "./sparkline";
import { Tooltip } from "./tooltip";
import { WordButton } from "./word-button";

/** The whole stat is a link, or its note can hold one: a link never stands in another. */
type StatNote =
  | {
      /** Where the number comes from: the page with its rows. */
      href?: string;
      /** A few words under the number: "15 customers", "in 249B". */
      note?: string;
    }
  | {
      href?: never;
      /** A few words under the number, which can hold a Link or a Time. */
      note?: JSX.Element;
    };

/** The number, and under it how it moved: a Stat without its label. A ChartPanel says its own. */
export function StatNumber(props: {
  mark?: JSX.Element;
  value: number | string | undefined;
  format: ChartFormat;
  muted?: boolean;
  tone?: "warning" | "error";
  previous?: number | null;
  goodWhen?: GoodWhen;
  note?: JSX.Element;
}) {
  const isRate = () => props.format === "percent";
  const change = () => {
    const { value, previous } = props;
    if (typeof value !== "number" || typeof previous !== "number") return null;
    return isRate() ? value - previous : previous ? (value - previous) / Math.abs(previous) : null;
  };
  const shown = () => {
    const value = props.value;
    return value === undefined ? "\u00a0" : typeof value === "number" ? <Amount value={value} format={props.format} /> : value;
  };
  return (
    <>
      <p class="interspan-stat-value" data-words={flag(typeof props.value === "string")} data-muted={flag(props.muted)} data-tone={props.tone}>
        <Show when={props.value !== undefined && props.mark}>
          {(mark) => (
            <span class="interspan-stat-mark" aria-hidden="true">
              {mark()}
            </span>
          )}
        </Show>
        {shown()}
      </p>
      <Show when={props.previous !== undefined || props.note}>
        <p class="interspan-stat-foot">
          <Change value={change()} unit={isRate() ? "points" : "percent"} goodWhen={props.goodWhen} />
          <Show when={props.note || change() === null}>
            <span>{props.note ?? "\u00a0"}</span>
          </Show>
        </p>
      </Show>
    </>
  );
}

/**
 * One number, or a word ("Async"), with its label, and how it moved against the period before. The change is green when it
 * is good and red when it is bad, which for costs, errors and latency means down: say so with `goodWhen="down"`. A rate
 * moves in points. With `href` the whole stat is one link.
 */
export function Stat(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What the label means, in a sentence. Its label is underlined, and says it under the pointer or in focus. */
  help?: string;
  /** Left out while loading: the label stays and the number's place is kept. */
  value: number | string | undefined;
  /** A ProviderLogo or an icon before it, where the figure is a name: the model that costs the most. */
  mark?: JSX.Element;
  /** What the numbers are, which says how they are written. */
  format?: ChartFormat;
  /** There is nothing to count: "None" or "—" in gray, not ink. */
  muted?: boolean;
  /** The number itself is bad or at risk, as a balance under zero is. */
  tone?: "warning" | "error";
  /** The same measure, the period before. null keeps its line while it is not known yet. */
  previous?: number | null;
  /** Which way is good, which picks the color of a change. */
  goodWhen?: GoodWhen;
  /** The values that led here, drawn under the number. */
  trend?: readonly (number | null)[];
} & StatNote) {
  const format = () => props.format ?? "count";
  const Body = () => (
    <>
      <p class="interspan-stat-label">
        <Show when={props.help} fallback={props.label}>
          {(help) => (
            <Tooltip content={help()}>
              {props.href ? (
                <span class="interspan-stat-help">{props.label}</span>
              ) : (
                <WordButton class="interspan-stat-help">{props.label}</WordButton>
              )}
            </Tooltip>
          )}
        </Show>
      </p>
      <StatNumber mark={props.mark} value={props.value} format={format()} muted={props.muted} tone={props.tone} previous={props.previous} goodWhen={props.goodWhen} note={props.note} />
      <Show when={props.trend}>{(trend) => <Sparkline values={trend()} format={format()} />}</Show>
    </>
  );
  const isLoading = () => props.value === undefined || undefined;
  return (
    <Show
      when={props.href}
      fallback={
        <div class="interspan-stat" aria-busy={isLoading()}>
          <Body />
        </div>
      }
    >
      {(href) => (
        <Anchor class="interspan-stat" href={href()} aria-busy={isLoading()} aria-description={props.help}>
          <Body />
        </Anchor>
      )}
    </Show>
  );
}
