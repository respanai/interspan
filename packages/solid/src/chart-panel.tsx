import { createMemo, createSignal, createUniqueId, Match, Show, splitProps, Switch, useContext, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import { BarChart, type BarChartProps } from "./bar-chart";
import { Button } from "./button";
import { seriesOf, tableSeries, type ChartProps, type LineSeries } from "./chart";
import { clockOf } from "./chart-time";
import type { GoodWhen } from "./change-of";
import type { ChartFormat } from "./chart-format";
import { addressOf, csvOf, linesOfRows, nameOfX, pickLines, saveCsv, type RowsColumn } from "./chart-rows";
import { xKindOf } from "./chart-time";
import { createCopy } from "./copy-button";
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
export type ChartPanelState = { kind: "empty"; message: string; action?: JSX.Element } | { kind: "error"; message: string; retry?: () => void };

/** The one figure over the chart, as a Stat writes it, and how it moved against the period before. */
type Figure =
  | {
      /** The figure over the chart. undefined while loading: its place is kept. */
      value: number | string | undefined;
      /** A ProviderLogo or an icon before the figure, where it is a name: the model that costs the most. */
      mark?: JSX.Element;
      /** The same measure, the period before. null keeps its line while it is not known yet. */
      previous?: number | null;
      /** Which way is good, which picks the color of a change. */
      goodWhen?: GoodWhen;
      /** A few words beside the change: "in 30 days". */
      note?: JSX.Element;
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
  controls?: JSX.Element;
  /** The same numbers in another tool: "Open in PostHog". */
  elsewhere?: { label: string; href: string };
  /** Given only while zoomed in: a button shows, and runs it. */
  onResetZoom?: () => void;
} & Figure;

function Drawn<R extends object>(props: { chart: PanelChart<R> } & Pick<ChartProps<R>, "data" | "label" | "format" | "loading" | "hidden" | "onHiddenChange">) {
  const [own, given] = splitProps(props, ["chart"]);
  return (
    <Switch>
      <Match when={own.chart.kind === "bar"}>
        <BarChart {...(own.chart as unknown as BarChartProps<R>)} {...given} />
      </Match>
      <Match when={own.chart.kind === "area"}>
        <AreaChart {...(own.chart as unknown as ChartProps<R>)} {...given} />
      </Match>
      <Match when={own.chart.kind === "line"}>
        <LineChart {...(own.chart as unknown as ChartProps<R, LineSeries<R>>)} {...given} />
      </Match>
    </Switch>
  );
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
  const around = useTimeZone();
  const hidden = () => props.hidden;
  const [query, setQuery] = createSignal("");
  const [sort, setSort] = createSignal<TableSort>();
  const [from, setFrom] = createSignal(0);
  const all = createMemo(() => columnsOf(props.chart, props.name, props.format));
  const series = () => seriesIn(all());
  const keys = () => series().map((column) => column.key);
  const columns = createMemo(() => all().filter((column) => !hidden().includes(column.of)));
  const said = createMemo(() => linesOfRows(props.data, props.chart.x, columns(), clockOf(props.chart.timeZone ?? around()), props.chart.partial ?? false));
  const lines = createMemo(() => pickLines(said(), query(), sort()));
  const start = () => (from() < lines().length ? from() : 0);
  const end = () => Math.min(start() + PAGE, lines().length);
  const isInTime = () => xKindOf(props.data, props.chart.x) === "time";
  const counted = (n: number) => n.toLocaleString("en-US");
  return (
    <div class="interspan-chart-panel-expanded">
      <Drawn chart={{ ...props.chart, size: "large" }} data={props.data} label={props.name} format={props.format} hidden={hidden()} onHiddenChange={series().length > 1 ? props.onHiddenChange : undefined} />
      <div class="interspan-chart-panel-rows">
        <Toolbar>
          <Field
            label={say("Search rows")}
            hideLabel
            name="rows"
            type="search"
            placeholder={say("Search rows")}
            value={query()}
            onChange={(words) => {
              setQuery(words);
              setFrom(0);
            }}
          />
          <Show when={series().length > 1}>
            <Picker
              kind="many"
              label={say("Series")}
              all={say("All series")}
              options={series().map((column) => ({ value: column.key, label: column.name }))}
              value={hidden().length ? keys().filter((key) => !hidden().includes(key)) : []}
              onChange={(shown) => {
                props.onHiddenChange(shown.length ? keys().filter((key) => !shown.includes(key)) : []);
                setSort(undefined);
              }}
            />
          </Show>
        </Toolbar>
        <Table
          label={props.name}
          pin={isInTime() ? "first" : undefined}
          columns={[{ name: nameOfX(props.data, props.chart.x), sortable: true, nowrap: isInTime() }, ...columns().map((column) => ({ name: column.name, align: "end" as const, sortable: "descending" as const }))]}
          rows={lines().slice(start(), end()).map((line) => line.cells)}
          sort={sort()}
          onSort={(next) => {
            setSort(next);
            setFrom(0);
          }}
          state={lines().length ? undefined : { kind: "empty", message: say("No matches") }}
          paging={
            props.data.length > PAGE
              ? {
                  range: say("{range} of {total}", { range: `${counted(lines().length ? start() + 1 : 0)}–${counted(end())}`, total: counted(lines().length) }),
                  onPrevious: start() > 0 ? () => setFrom(Math.max(0, start() - PAGE)) : undefined,
                  onNext: end() < lines().length ? () => setFrom(start() + PAGE) : undefined,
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
  const own = createUniqueId();
  const nameId = () => (props.id ? `${props.id}-name` : own);
  const Name = HEADINGS[levelUnder(useContext(HeadingLevel), 3)];
  const format = () => props.format ?? "count";
  const [isOpen, setIsOpen] = createSignal(false);
  // What is hidden on the panel is hidden in its dialog too. Other data can leave none of what was shown: then all of it is.
  const [kept, setHidden] = createSignal<string[]>([]);
  const keys = createMemo(() => seriesIn(columnsOf(props.chart, props.name, format())).map((column) => column.key));
  const hidden = createMemo(() => (keys().every((key) => kept().includes(key)) ? [] : kept().filter((key) => keys().includes(key))));
  const [isCopied, copy] = createCopy(() => (props.id ? addressOf(props.id) : ""));
  const rows = () => (props.state || !props.data?.length ? undefined : props.data);
  const items = createMemo((): MenuItem[] => [
    ...(rows()
      ? [
          { name: say("Expand"), onSelect: () => setIsOpen(true) },
          { name: say("Download CSV"), onSelect: () => saveCsv(props.name, csvOf(rows() ?? [], props.chart.x, columnsOf(props.chart, props.name, format()))) },
        ]
      : []),
    ...(props.id ? [{ name: say("Copy link"), onSelect: () => void copy() }] : []),
    ...(props.elsewhere ? [{ name: props.elsewhere.label, href: props.elsewhere.href }] : []),
  ]);
  const retry = () => (props.state?.kind === "error" ? props.state.retry : undefined);
  return (
    <section class="interspan-chart-panel" id={props.id} aria-labelledby={nameId()}>
      <div class="interspan-chart-panel-head">
        <Dynamic component={Name} class="interspan-stat-label interspan-chart-panel-name" id={nameId()}>
          <Show when={props.help} fallback={props.name}>
            {(help) => (
              <Tooltip content={help()}>
                <WordButton class="interspan-stat-help">{props.name}</WordButton>
              </Tooltip>
            )}
          </Show>
        </Dynamic>
        <div class="interspan-chart-panel-end interspan-sized" data-size="small">
          <Show when={items().length}>
            <span class="interspan-chart-panel-menu" data-copied={flag(isCopied())}>
              <Menu label={say("Actions for {name}", { name: props.name })} icon={<span class="interspan-chart-panel-more" />} items={items()} align="end" />
              <span class="interspan-visually-hidden" role="status">
                {isCopied() ? say("Copied") : ""}
              </span>
            </span>
          </Show>
          <Show when={props.onResetZoom}>
            <Button onClick={() => props.onResetZoom?.()}>{say("Reset zoom")}</Button>
          </Show>
          {props.controls}
        </div>
      </div>
      <Show when={"value" in props}>
        <div class="interspan-stat" aria-busy={props.value === undefined || undefined}>
          <StatNumber mark={props.mark} value={props.value} format={format()} previous={props.previous} goodWhen={props.goodWhen} note={props.note} />
        </div>
      </Show>
      <Show when={props.state} fallback={<Drawn chart={props.chart} data={props.data} label={props.name} format={format()} loading={props.loading} hidden={hidden()} onHiddenChange={keys().length > 1 ? setHidden : undefined} />}>
        {(state) => (
          <div class="interspan-chart-panel-state" data-size={props.chart.size ?? "large"} role={state().kind === "error" ? "alert" : undefined}>
            <p>{state().message}</p>
            {(state() as { action?: JSX.Element }).action}
            <Show when={retry()}>
              <Button onClick={() => retry()?.()}>{say("Retry")}</Button>
            </Show>
          </div>
        )}
      </Show>
      <Show when={rows()}>
        {(data) => (
          <Dialog open={isOpen()} onClose={() => setIsOpen(false)} title={props.name} description={props.help} width="page">
            <Show when={isOpen()}>
              <Expanded name={props.name} data={data()} format={format()} chart={props.chart} hidden={hidden()} onHiddenChange={setHidden} />
            </Show>
          </Dialog>
        )}
      </Show>
    </section>
  );
}
