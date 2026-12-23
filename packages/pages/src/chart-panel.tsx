"use client";
import { useContext, useId, useState, type ReactNode } from "react";
import { BarChart, type BarChartProps } from "./bar-chart";
import { Button } from "./button";
import { clockOf, seriesOf, tableSeries, type ChartProps, type LineSeries } from "./chart";
import type { GoodWhen } from "./change-of";
import type { ChartFormat } from "./chart-format";
import { addressOf, csvOf, linesOfRows, nameOfX, pickLines, saveCsv, type RowsColumn } from "./chart-rows";
import { xKindOf } from "./chart-time";
import { useCopy } from "./copy-button";
import { Dialog } from "./dialog";
import { Field } from "./field";
import { flag } from "./flag";
import { HeadingLevel, HEADINGS, levelUnder } from "./heading-level";
import { AreaChart, LineChart } from "./line-chart";
import { Menu, type MenuItem } from "./menu";
import { Picker } from "./picker";
import { StatNumber } from "./stat";
import { Table, type TableSort } from "./table";
import { useTimeZone } from "./time-zone";
import { Toolbar } from "./toolbar";
import { Tooltip } from "./tooltip";
import { say } from "./words";
import { WordButton } from "./word-button";

/** What the panel gives its chart itself. */
type Given = "data" | "label" | "format" | "loading" | "hidden" | "onHiddenChange";
type Without<T> = T extends unknown ? Omit<T, Given> : never;
/** Which chart, and what that chart takes: its `x`, its `y`, a size, marks. */
export type PanelChart<R extends object> =
  | ({ kind: "line" } & Without<ChartProps<R, LineSeries<R>>>)
  | ({ kind: "area" } & Without<ChartProps<R>>)
  | ({ kind: "bar" } & Without<BarChartProps<R>>)
  // One the reader switches between kinds: what all of them take.
  | ({ kind: "line" | "area" | "bar" } & Without<ChartProps<R>>);

/** What stands in the chart's place: nothing to draw, with one step on, or a read that failed, with what failed. */
export type ChartPanelState = { kind: "empty"; message: string; action?: ReactNode } | { kind: "error"; message: string; retry?: () => void };

/** The one figure over the chart, as a Stat writes it, and how it moved against the period before. */
type Figure =
  | {
      /** The figure over the chart. undefined while loading: its place is kept. */
      value: number | string | undefined;
      /** A ProviderLogo or an icon before the figure, where it is a name: the model that costs the most. */
      mark?: ReactNode;
      /** The same measure, the period before. null keeps its line while it is not known yet. */
      previous?: number | null;
      /** Which way is good, which picks the color of a change. */
      goodWhen?: GoodWhen;
      /** A few words beside the change: "in 30 days". */
      note?: ReactNode;
    }
  | { value?: never; mark?: never; previous?: never; goodWhen?: never; note?: never };

export type ChartPanelProps<R extends object> = {
  /** Makes it a place on the page, so its link can be copied. */
  id?: string;
  /** What the chart shows. */
  name: string;
  /** What the name means, in a sentence, under the pointer or in focus. */
  help?: string;
  /** The rows, for the chart, the table behind it and the file. Left out while loading: everything keeps its place. */
  data: readonly R[] | undefined;
  /** Other rows are on their way. The ones shown go faint and keep their place. */
  loading?: boolean;
  /** What the numbers are, which says how they are written. */
  format?: ChartFormat;
  chart: PanelChart<R>;
  /** Why there is no chart, at the chart's own height. */
  state?: ChartPanelState;
  /** What shapes the chart, at the end of the name's line: a Segmented, a Picker. */
  controls?: ReactNode;
  /** The same numbers in another tool: "Open in PostHog". */
  elsewhere?: { label: string; href: string };
  /** Given only while zoomed in: a button shows, and runs it. */
  onResetZoom?: () => void;
} & Figure;

function Drawn<R extends object>({ chart, ...given }: { chart: PanelChart<R> } & Pick<ChartProps<R>, "data" | "label" | "format" | "loading" | "hidden" | "onHiddenChange">) {
  const { kind, ...own } = chart;
  if (kind === "bar") return <BarChart {...({ ...own, ...given } as BarChartProps<R>)} />;
  const lines = { ...own, ...given } as ChartProps<R, LineSeries<R>>;
  return kind === "area" ? <AreaChart {...(lines as ChartProps<R>)} /> : <LineChart {...lines} />;
}

/** Each series, then what is drawn beside it: the period before, a forecast. A lone series is called what the chart is. */
function columnsOf<R extends object>(chart: PanelChart<R>, name: string, format: ChartFormat): (RowsColumn & { of: string })[] {
  const over = chart.kind === "bar" && "line" in chart ? chart.line : undefined;
  const series = seriesOf(chart.y as ChartProps<R, LineSeries<R>>["y"]);
  return [
    ...series.flatMap((s) => tableSeries([s], name).map((column) => ({ of: s.key, key: column.key, name: column.name || name, format }))),
    ...(over ? [{ of: over.key, key: over.key, name: over.name, format: over.format ?? format }] : []),
  ];
}

/** What a name on the chart hides or shows. A series and what is drawn beside it come and go as one. */
const seriesIn = <C extends RowsColumn & { of: string }>(columns: readonly C[]) => columns.filter((column) => column.key === column.of);

const PAGE = 50;

/** The chart again, as wide as a page, which of its series show, and the rows behind it. */
function Expanded<R extends object>(props: { name: string; data: readonly R[]; format: ChartFormat; chart: PanelChart<R>; hidden: string[]; onHiddenChange: (hidden: string[]) => void }) {
  const { name, data, chart, hidden, onHiddenChange } = props;
  const around = useTimeZone();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<TableSort>();
  const [from, setFrom] = useState(0);
  const all = columnsOf(chart, name, props.format);
  const series = seriesIn(all);
  const keys = series.map((column) => column.key);
  const columns = all.filter((column) => !hidden.includes(column.of));
  const lines = pickLines(linesOfRows(data, chart.x, columns, clockOf(chart.timeZone ?? around), chart.partial ?? false), query, sort);
  const start = from < lines.length ? from : 0;
  const end = Math.min(start + PAGE, lines.length);
  const isInTime = xKindOf(data, chart.x) === "time";
  const counted = (n: number) => n.toLocaleString("en-US");
  return (
    <div className="interspan-chart-panel-expanded">
      <Drawn chart={{ ...chart, size: "large" }} data={data} label={name} format={props.format} hidden={hidden} onHiddenChange={series.length > 1 ? onHiddenChange : undefined} />
      <div className="interspan-chart-panel-rows">
        <Toolbar>
          <Field label={say("Search rows")} hideLabel name="rows" type="search" placeholder={say("Search rows")} value={query} onChange={(words) => {
            setQuery(words);
            setFrom(0);
          }} />
          {series.length > 1 ? (
            <Picker
              kind="many"
              label={say("Series")}
              all={say("All series")}
              options={series.map((column) => ({ value: column.key, label: column.name }))}
              value={hidden.length ? keys.filter((key) => !hidden.includes(key)) : []}
              onChange={(shown) => {
                onHiddenChange(shown.length ? keys.filter((key) => !shown.includes(key)) : []);
                setSort(undefined);
              }}
            />
          ) : null}
        </Toolbar>
        <Table
          label={name}
          pin={isInTime ? "first" : undefined}
          columns={[{ name: nameOfX(data, chart.x), sortable: true, nowrap: isInTime }, ...columns.map((column) => ({ name: column.name, align: "end" as const, sortable: "descending" as const }))]}
          rows={lines.slice(start, end).map((line) => line.cells)}
          sort={sort}
          onSort={(next) => {
            setSort(next);
            setFrom(0);
          }}
          state={lines.length ? undefined : { kind: "empty", message: say("No matches") }}
          paging={
            data.length > PAGE
              ? {
                  range: say("{range} of {total}", { range: `${counted(lines.length ? start + 1 : 0)}–${counted(end)}`, total: counted(lines.length) }),
                  onPrevious: start > 0 ? () => setFrom(Math.max(0, start - PAGE)) : undefined,
                  onNext: end < lines.length ? () => setFrom(start + PAGE) : undefined,
                }
              : undefined
          }
        />
      </div>
    </div>
  );
}

/**
 * A chart with what goes around it: its name, one figure and its change, and the controls that shape it. Its actions
 * stand in a menu that shows under the pointer or in focus, and always on a touch screen: expand it to a dialog with the
 * rows behind it, download them, copy its link, open it elsewhere. The rows are given once. Loading, empty and failed
 * keep the chart's height.
 */
export function ChartPanel<R extends object>(props: ChartPanelProps<R>) {
  const own = useId();
  const nameId = props.id ? `${props.id}-name` : own;
  const level = levelUnder(useContext(HeadingLevel), 3);
  const Name = HEADINGS[level];
  const { name, help, chart, state, data } = props;
  const format = props.format ?? "count";
  const [isOpen, setIsOpen] = useState(false);
  // What is hidden on the panel is hidden in its dialog too. Other data can leave none of what was shown: then all of it is.
  const [kept, setHidden] = useState<string[]>([]);
  const keys = seriesIn(columnsOf(chart, name, format)).map((column) => column.key);
  const hidden = keys.every((key) => kept.includes(key)) ? [] : kept.filter((key) => keys.includes(key));
  const [isCopied, copy] = useCopy(() => (props.id ? addressOf(props.id) : ""));
  const rows = state || !data?.length ? undefined : data;
  const items: MenuItem[] = [
    ...(rows
      ? [
          { name: say("Expand"), onSelect: () => setIsOpen(true) },
          { name: say("Download CSV"), onSelect: () => saveCsv(name, csvOf(rows, chart.x, columnsOf(chart, name, format))) },
        ]
      : []),
    ...(props.id ? [{ name: say("Copy link"), onSelect: () => void copy() }] : []),
    ...(props.elsewhere ? [{ name: props.elsewhere.label, href: props.elsewhere.href }] : []),
  ];
  return (
    <section className="interspan-chart-panel" id={props.id} aria-labelledby={nameId}>
      <div className="interspan-chart-panel-head">
        <Name className="interspan-stat-label interspan-chart-panel-name" id={nameId}>
          {help ? (
            <Tooltip content={help}>
              <WordButton className="interspan-stat-help">{name}</WordButton>
            </Tooltip>
          ) : (
            name
          )}
        </Name>
        <div className="interspan-chart-panel-end interspan-sized" data-size="small">
          {items.length ? (
            <span className="interspan-chart-panel-menu" data-copied={flag(isCopied)}>
              <Menu label={say("Actions for {name}", { name })} icon={<span className="interspan-chart-panel-more" />} items={items} align="end" />
              <span className="interspan-visually-hidden" role="status">
                {isCopied ? say("Copied") : ""}
              </span>
            </span>
          ) : null}
          {props.onResetZoom ? <Button onClick={() => props.onResetZoom?.()}>{say("Reset zoom")}</Button> : null}
          {props.controls}
        </div>
      </div>
      {"value" in props ? (
        <div className="interspan-stat" aria-busy={props.value === undefined || undefined}>
          <StatNumber mark={props.mark} value={props.value} format={format} previous={props.previous} goodWhen={props.goodWhen} note={props.note} />
        </div>
      ) : null}
      {state ? (
        <div className="interspan-chart-panel-state" data-size={chart.size ?? "large"} role={state.kind === "error" ? "alert" : undefined}>
          <p>{state.message}</p>
          {state.kind === "empty" ? state.action : state.retry ? <Button onClick={() => state.retry?.()}>{say("Retry")}</Button> : null}
        </div>
      ) : (
        <Drawn chart={chart} data={data} label={name} format={format} loading={props.loading} hidden={hidden} onHiddenChange={keys.length > 1 ? setHidden : undefined} />
      )}
      {rows ? (
        <Dialog open={isOpen} onClose={() => setIsOpen(false)} title={name} description={help} width="page">
          {isOpen ? <Expanded name={name} data={rows} format={format} chart={chart} hidden={hidden} onHiddenChange={setHidden} /> : null}
        </Dialog>
      ) : null}
    </section>
  );
}
