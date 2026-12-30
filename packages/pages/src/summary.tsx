import type { ReactNode } from "react";
import type { ChartFormat, ChartTone } from "./chart-format";
import { Link } from "./link";
import { Name, type NameProps } from "./name";
import { Properties, type Property } from "./inspector";
import { Sparkline } from "./sparkline";
import { Stat } from "./stat";
import { SummaryHead } from "./tooltip";
import { TopList, type TopItem, type TopListItems } from "./top-lists";

export type SummaryFigure = Omit<Parameters<typeof Stat>[0], "value" | "href" | "trend" | "note"> & {
  /** The number, or a word. */
  value?: number | string;
  /** A few words under the number. */
  note?: string;
};

export type SummaryItem = TopItem;

export type SummaryProps = Omit<NameProps, "wrap" | "match" | "showCode"> & {
  /** What it is, on one line under the name: a plan, an owner. */
  line?: ReactNode;
  /** One to three numbers, side by side. */
  figures?: readonly SummaryFigure[];
  /** One measure over time. */
  trend?: {
    /** What it measures. Read out. */
    label: string;
    values?: readonly (number | null)[];
    format?: ChartFormat;
    /** What each value is, in order: "Dec 3". */
    points?: readonly string[];
    tone?: ChartTone;
  };
  /** What needs no figure, as a name and a value. */
  facts?: readonly (Omit<Property, "value"> & { value?: ReactNode })[];
  /** The first few of something, most first. */
  list?: TopListItems;
  /** The pages about it. */
  links?: readonly { label: string; href: string }[];
  /** Its parts are blank, each in its place: give the labels it will have. */
  loading?: boolean;
  /** Why it could not be read, in a line. It stands in place of the parts, under a name that still links. */
  error?: string;
};

const BLANK = "\u00a0";

/**
 * What is known about one thing, in little: its name, up to three figures, a trend, a few facts, a short list and the pages
 * about it. Give the parts it has, and they always stand in that order. In a HoverCard it is the card. On a page it has a
 * frame of its own.
 */
export function Summary(props: SummaryProps) {
  const { figures, trend, facts, list, links, loading, error } = props;
  return (
    <div className="interspan-summary" aria-busy={loading || undefined}>
      <div className="interspan-summary-head">
        {/* Nothing of the name waits in a tooltip here: it wraps, and its code and state are in words. */}
        <SummaryHead>
          <Name name={props.name} mark={props.mark} href={props.href} code={props.code} showCode state={props.state} wrap />
        </SummaryHead>
        {props.line || loading ? <p className="interspan-summary-line">{loading ? BLANK : props.line}</p> : null}
      </div>
      {error ? <p className="interspan-summary-line">{error}</p> : null}
      {figures?.length && !error ? (
        <div className="interspan-summary-figures">
          {figures.map((figure) => (
            <Stat key={figure.label} {...figure} value={loading ? undefined : figure.value} previous={loading && figure.previous !== undefined ? null : figure.previous} note={loading && figure.note ? BLANK : figure.note} />
          ))}
        </div>
      ) : null}
      {trend && !error ? <Sparkline {...trend} values={loading ? [] : (trend.values ?? [])} /> : null}
      {facts?.length && !error ? <Properties items={facts.map((fact) => ({ ...fact, value: loading ? BLANK : fact.value }))} /> : null}
      {list && !error ? <TopList {...list} loading={loading} /> : null}
      {links?.length ? (
        <div className="interspan-summary-links">
          {links.map((link) => (
            <Link key={link.href} href={link.href} variant="subtle">
              {link.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
