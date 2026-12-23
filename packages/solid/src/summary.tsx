import { createMemo, Show, type JSX } from "solid-js";
import { Amount } from "./amount";
import type { ChartFormat, ChartTone } from "./chart-format";
import { Keyed } from "./keyed";
import { Link } from "./link";
import { Name, type NameProps } from "./name";
import { Properties, type Property } from "./inspector";
import { Sparkline } from "./sparkline";
import { Stat } from "./stat";
import { SummaryHead } from "./tooltip";

export type SummaryFigure = Omit<Parameters<typeof Stat>[0], "value" | "href" | "trend" | "note"> & {
  /** The number, or a word. */
  value?: number | string;
  /** A few words under the number. */
  note?: string;
};

export type SummaryItem = Omit<NameProps, "wrap" | "match"> & { value: number | string };

export type SummaryProps = Omit<NameProps, "wrap" | "match" | "showCode"> & {
  /** What it is, on one line under the name: a plan, an owner. */
  line?: JSX.Element;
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
  facts?: readonly (Omit<Property, "value"> & { value?: JSX.Element })[];
  /** The first few of something, most first. */
  list?: { label: string; items?: readonly SummaryItem[]; format?: ChartFormat };
  /** The pages about it. */
  links?: readonly { label: string; href: string }[];
  /** Its parts are blank, each in its place: give the labels it will have. */
  loading?: boolean;
  /** Why it could not be read, in a line. It stands in place of the parts, under a name that still links. */
  error?: string;
};

const BLANK = "\u00a0";
/** How many lines a list keeps while it loads. */
const FEW = 3;

/**
 * What is known about one thing, in little: its name, up to three figures, a trend, a few facts, a short list and the pages
 * about it. Give the parts it has, and they always stand in that order. In a HoverCard it is the card. On a page it has a
 * frame of its own.
 */
export function Summary(props: SummaryProps) {
  const items = (): readonly (SummaryItem | undefined)[] => (props.loading ? Array.from({ length: FEW }, () => undefined) : (props.list?.items ?? []));
  // Read once: what is given as elements is made again at every read.
  const line = createMemo(() => props.line);
  const isWhole = () => !props.error;
  return (
    <div class="interspan-summary" aria-busy={props.loading || undefined}>
      <div class="interspan-summary-head">
        {/* Nothing of the name waits in a tooltip here: it wraps, and its code and state are in words. */}
        <SummaryHead>
          <Name name={props.name} mark={props.mark} href={props.href} code={props.code} showCode state={props.state} wrap />
        </SummaryHead>
        <Show when={line() || props.loading}>
          <p class="interspan-summary-line">{props.loading ? BLANK : line()}</p>
        </Show>
      </div>
      <Show when={props.error}>
        <p class="interspan-summary-line">{props.error}</p>
      </Show>
      <Show when={isWhole() && props.figures?.length}>
        <div class="interspan-summary-figures">
          <Keyed each={props.figures} by={(figure) => figure.label}>
            {(figure) => (
              <Stat
                {...figure()}
                value={props.loading ? undefined : figure().value}
                previous={props.loading && figure().previous !== undefined ? null : figure().previous}
                note={props.loading && figure().note ? BLANK : figure().note}
              />
            )}
          </Keyed>
        </div>
      </Show>
      <Show when={isWhole() && props.trend}>{(trend) => <Sparkline {...trend()} values={props.loading ? [] : (trend().values ?? [])} />}</Show>
      <Show when={isWhole() && props.facts?.length}>
        <Properties items={(props.facts ?? []).map((fact) => ({ ...fact, value: props.loading ? BLANK : fact.value }))} />
      </Show>
      <Show when={isWhole() && (props.loading || items().length > 0) && props.list}>
        {(list) => (
          <div class="interspan-summary-list">
            <p>{list().label}</p>
            <ol>
              <Keyed each={items()} by={(item) => item?.name ?? ""}>
                {(item) => (
                  <li>
                    <Show when={item()} fallback={<span class="interspan-summary-value">{BLANK}</span>}>
                      {(known) => (
                        <>
                          <Name {...known()} />
                          <span class="interspan-summary-value">{typeof known().value === "number" ? <Amount value={known().value as number} format={list().format} /> : known().value}</span>
                        </>
                      )}
                    </Show>
                  </li>
                )}
              </Keyed>
            </ol>
          </div>
        )}
      </Show>
      <Show when={props.links?.length}>
        <div class="interspan-summary-links">
          <Keyed each={props.links} by={(link) => link.href}>
            {(link) => (
              <Link href={link().href} variant="subtle">
                {link().label}
              </Link>
            )}
          </Keyed>
        </div>
      </Show>
    </div>
  );
}
