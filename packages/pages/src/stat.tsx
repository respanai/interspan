import type { ReactNode } from "react";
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
      note?: ReactNode;
    };

type StatNumberProps = {
  mark?: ReactNode;
  value: number | string | undefined;
  format: ChartFormat;
  muted?: boolean;
  tone?: "warning" | "error";
  previous?: number | null;
  goodWhen?: GoodWhen;
  note?: ReactNode;
};

/** The number, and under it how it moved: a Stat without its label. A ChartPanel says its own. */
export function StatNumber(props: StatNumberProps) {
  const { value, previous, format } = props;
  const isNumber = typeof value === "number";
  const isRate = format === "percent";
  const change = !isNumber || typeof previous !== "number" ? null : isRate ? value - previous : previous ? (value - previous) / Math.abs(previous) : null;
  return (
    <>
      <p className="interspan-stat-value" data-words={flag(typeof value === "string")} data-muted={flag(props.muted)} data-tone={props.tone}>
        {props.mark && value !== undefined ? (
          <span className="interspan-stat-mark" aria-hidden="true">
            {props.mark}
          </span>
        ) : null}
        {value === undefined ? "\u00a0" : isNumber ? <Amount value={value} format={format} /> : value}
      </p>
      {previous !== undefined || props.note ? (
        <p className="interspan-stat-foot">
          <Change value={change} unit={isRate ? "points" : "percent"} goodWhen={props.goodWhen} />
          {props.note || change === null ? <span>{props.note ?? "\u00a0"}</span> : null}
        </p>
      ) : null}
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
  mark?: ReactNode;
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
  const { value } = props;
  const format = props.format ?? "count";
  const body = (
    <>
      <p className="interspan-stat-label">
        {props.help ? (
          <Tooltip content={props.help}>
            {props.href ? (
              <span className="interspan-stat-help">{props.label}</span>
            ) : (
              <WordButton className="interspan-stat-help">{props.label}</WordButton>
            )}
          </Tooltip>
        ) : (
          props.label
        )}
      </p>
      <StatNumber mark={props.mark} value={value} format={format} muted={props.muted} tone={props.tone} previous={props.previous} goodWhen={props.goodWhen} note={props.note} />
      {props.trend ? <Sparkline values={props.trend} format={format} /> : null}
    </>
  );
  const isLoading = value === undefined || undefined;
  return props.href ? (
    <Anchor className="interspan-stat" href={props.href} aria-busy={isLoading} aria-description={props.help}>
      {body}
    </Anchor>
  ) : (
    <div className="interspan-stat" aria-busy={isLoading}>
      {body}
    </div>
  );
}
