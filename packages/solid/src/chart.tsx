import { createMemo, createEffect, createSignal, For, Index, onCleanup, onMount, Show, type Accessor, type JSX } from "solid-js";
import { Anchor } from "./link";
import { flag } from "./flag";
import { isAgent } from "./provider-art";
import { Avatar } from "./avatar";
import { ProviderLogo, type ProviderName } from "./provider-logo";

// What every chart shares: the shape of its data, its numbers, its axes, its tooltip and its frame.
// A chart takes rows and reports clicks. It never fetches, filters or keeps time ranges: that is the app's.

import { exact, walkedRows, type ChartFormat, type ChartTone } from "./chart-format";
import { zoomAt } from "./zoom";
import { say, type Word } from "./words";
export { compact, compactColumn, exact, matchScale, niceStep, tickFormatter, valueScale, type ChartFormat, type ChartTone, type Scale } from "./chart-format";
export { clockOf, stepOf, xKindOf, xNumber } from "./chart-time";
export type ChartSize = "small" | "large";

type Row = object;
/** The keys of a row whose values are numbers (or missing). */
export type NumberKey<R extends Row> = { [K in keyof R]-?: R[K] extends number | null | undefined ? K : never }[keyof R] & string;
/** The keys of a row whose values can stand on an axis: dates, ISO date strings, numbers or names. */
export type AxisKey<R extends Row> = { [K in keyof R]-?: R[K] extends string | number | Date ? K : never }[keyof R] & string;

/** What stands before a name on a chart: a provider's logo, or a person's picture, whose initials stand in where `src` is missing. */
export type ChartLogo = ProviderName | { src?: string };

/**
 * One series. `previous` names the key of the same measure a period earlier, drawn dashed behind it.
 * Its color comes from what it is. `tone`: an outcome (good, at risk, failed). `brand`: a provider's own color.
 * Otherwise one series is ink, and two or more (or one beside providers) are told apart by the series colors, the first being yours;
 * past five, the rest are gray. `logo`: the provider's logo before its name, where the series is one or runs on one: an agent's in its own colors, a company's in the text's. It leaves the series' color alone.
 */
export type ChartSeries<R extends Row> = { key: NumberKey<R>; name: string; tone?: ChartTone; brand?: ProviderName; logo?: ChartLogo; previous?: NumberKey<R> };

/**
 * A series of a LineChart. `forecast` names the key of what it is expected to be: a dashed line in its color, going on from
 * the last value known. `range` names the keys of the least and the most that is likely, such as p10 and p90: a pale band.
 */
export type LineSeries<R extends Row> = ChartSeries<R> & { forecast?: NumberKey<R>; range?: readonly [low: NumberKey<R>, high: NumberKey<R>] };

/** How a series is drawn: a shade of ink (0 strongest), a series color (s1 to s5, s6 is the gray of the rest), or a provider's color. */
export type SeriesPaint = 0 | 1 | 2 | 3 | 4 | "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | ProviderName;
/** A line across the chart at a value: a limit, a goal, an average. */
export type ChartMark = { value: number; label: string; tone?: ChartTone };

export type ChartProps<R extends Row, S = ChartSeries<R>> = {
  /** The rows, in order along the x axis. Left out while loading: the chart keeps its box and shows nothing. */
  data: readonly R[] | undefined;
  /** Other rows are on their way. The ones shown go faint and keep their place. */
  loading?: boolean;
  /** The key of each row's place along the bottom: a date, a name. */
  x: AxisKey<R>;
  /** One key, or the series to draw. */
  y: NumberKey<R> | readonly S[];
  /** What the chart is, for screen readers and the data table behind it. */
  label: string;
  /** What the numbers are, which says how they are written. */
  format?: ChartFormat;
  /** How tall it is. */
  size?: ChartSize;
  /** The time zone its days, months and hours are counted in: "UTC" for rows counted there. Left out, it is the TimeZone around it, or where the reader is.
   * Hours are read with the zone's name, and days where the TimeZone around it is another. */
  timeZone?: string;
  /** Lines drawn across at a value: a target, a limit. */
  marks?: readonly ChartMark[];
  /** The last row is a period still running: drawn lighter, and called so far. */
  partial?: boolean;
  /** A point or bar pressed, or Enter on the one in focus. `series` is the key of the part or line pressed: the only one, or
   * the one under the pointer. With several, a press beside them and Enter choose the whole row, and it is undefined. */
  onSelect?: (row: R, series: NumberKey<R> | undefined) => void;
  /** Given, dragging across the plot chooses the rows from one to another, as Shift and the arrow keys do, then Enter. The
   * chart keeps no range: give it the rows between. A finger reads the plot and never zooms it. */
  onZoom?: (from: R, to: R) => void;
  /** The keys of the series that are not drawn. The axis follows what is left. */
  hidden?: readonly string[];
  /** Given, a series' name is a button that hides it, or shows it again. The last one shown stays. */
  onHiddenChange?: (hidden: string[]) => void;
};

export type Series = { key: string; name: string; logo?: ChartLogo; tone: ChartTone | undefined; previous: string | undefined; forecast?: string; range?: readonly [low: string, high: string]; shade: SeriesPaint };

export function seriesOf<R extends Row>(y: ChartProps<R, LineSeries<R>>["y"]): Series[] {
  // A lone key has no name to show: its tooltip gives the value alone.
  const list: readonly LineSeries<R>[] = typeof y === "string" ? [{ key: y, name: "" }] : (y as readonly LineSeries<R>[]);
  // Series that are neither outcomes nor providers take the series colors when there are two of them or more, or when one
  // stands beside providers (yours against theirs). A lone series is ink.
  const plain = list.filter((s) => !s.tone && !s.brand).length;
  const isCategory = plain >= 2 || (plain === 1 && list.some((s) => s.brand));
  let slot = 0;
  return list.map((s, i) => {
    // Beside others, neutral is the gray of the rest. Alone it is ink, as any series is.
    const shade: SeriesPaint = s.brand ?? (s.tone === "neutral" && list.length > 1 ? "s6" : isCategory && !s.tone ? (`s${Math.min(++slot, 6)}` as SeriesPaint) : (Math.min(i, 4) as SeriesPaint));
    return { key: s.key, name: s.name, logo: s.logo, tone: s.tone, previous: s.previous, forecast: s.forecast, range: s.range, shade };
  });
}

/** What is hidden once a name has been pressed. The last series shown stays. */
export function hiddenAfter(series: readonly Series[], hidden: readonly string[], key: string): string[] {
  const now = series.filter((s) => hidden.includes(s.key)).map((s) => s.key);
  if (now.includes(key)) return now.filter((k) => k !== key);
  return now.length + 1 < series.length ? [...now, key] : now;
}

/** What a screen reader's table lists: each series, then the lines drawn beside it. */
export function tableSeries(series: readonly Series[], label: string): Series[] {
  return series.flatMap((s) => {
    const beside = (key: string | undefined, what: Word) => (key ? [{ ...s, key, name: say(what, { name: s.name || label }) }] : []);
    return [s, ...beside(s.previous, "{name}, previous"), ...beside(s.forecast, "{name}, forecast"), ...beside(s.range?.[0], "{name}, low"), ...beside(s.range?.[1], "{name}, high")];
  });
}

export const valueAt = (row: Row, key: string): number | null => {
  const v = (row as Record<string, unknown>)[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};

// ——— The frame ———

/** The plot's size in pixels, measured; zero until the first measure, so nothing is drawn at a guessed size. */
export function createPlotSize() {
  let plot: HTMLDivElement | undefined;
  const [box, setBox] = createSignal({ width: 0, height: 0 }, { equals: (a, b) => a.width === b.width && a.height === b.height });
  onMount(() => {
    const el = plot;
    if (!el) return;
    const read = () => setBox({ width: el.clientWidth, height: el.clientHeight });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    onCleanup(() => observer.disconnect());
  });
  return [(el: HTMLDivElement) => (plot = el), box] as const;
}

/** What is under the pointer: a row, and the key of the series pointed at, if one is. */
export type Aim = { row: number; series?: string };
type Aiming = {
  aim: (x: number, y: number) => Aim | null;
  onPick: (row: number, series: string | undefined) => void;
  /** Given, two rows can be chosen by dragging, or with Shift and the arrow keys. */
  onZoom?: (from: number, to: number) => void;
  /** Where a key goes from the row in focus, where rows stand in more than one line. Left out, the arrows go one row on or back. */
  move?: (key: string, now: number | null) => number | undefined;
  /** A finger only taps: that shows what is there and picks nothing, and a drag is left to the page. Left out, a finger moves along the rows. */
  taps?: boolean;
};

/** The row a key moves to, from the one in focus. */
const moved = (key: string, n: number, now: number | null): number | undefined =>
  ({
    ArrowRight: Math.min(n - 1, (now ?? -1) + 1),
    ArrowDown: Math.min(n - 1, (now ?? -1) + 1),
    ArrowLeft: Math.max(0, (now ?? n) - 1),
    ArrowUp: Math.max(0, (now ?? n) - 1),
    Home: 0,
    End: n - 1,
  })[key];

/**
 * Which row is in focus, under the pointer or moved to with the arrow keys, and the span of rows being chosen to zoom into.
 * `on` is what the plot listens to.
 */
export function createActive(count: Accessor<number>, { aim, onPick, onZoom, move, taps }: Omit<Aiming, "onZoom"> & { onZoom: Accessor<Aiming["onZoom"]> }) {
  const [chosen, setChosen] = createSignal<Aim | null>(null);
  const [anchor, setAnchor] = createSignal<number | null>(null);
  // A drag ends in a click, which picks nothing.
  let isDragged = false;
  let isFinger = false;
  // Fewer rows than before: a row that is gone is not in focus.
  const at = () => {
    const aimed = chosen();
    return aimed !== null && aimed.row < count() ? aimed : null;
  };
  const active = () => at()?.row ?? null;
  const spanTo = (to: number | null) => {
    const from = anchor();
    return from !== null && to !== null && from !== to && from < count() ? ([Math.min(from, to), Math.max(from, to)] as const) : null;
  };
  const span = () => spanTo(active());
  const zoom = (rows: ReturnType<typeof spanTo>) => {
    setAnchor(null);
    if (!rows) return;
    onZoom()?.(rows[0], rows[1]);
    setChosen(null);
  };
  type OnPlot = PointerEvent & { currentTarget: HTMLDivElement };
  const read = (e: MouseEvent & { currentTarget: HTMLDivElement }) => {
    const box = e.currentTarget.getBoundingClientRect();
    return count() ? aim(e.clientX - box.left, e.clientY - box.top) : null;
  };
  const on = {
    onPointerDown: (e: OnPlot) => {
      isFinger = Boolean(taps) && e.pointerType === "touch";
      if (isFinger) return;
      const to = read(e);
      setChosen(to);
      isDragged = false;
      if (!onZoom() || !to || e.button !== 0 || e.pointerType === "touch") return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setAnchor(to.row);
    },
    onPointerMove: (e: OnPlot) => {
      if (taps && e.pointerType === "touch") return;
      const to = read(e);
      setChosen(to);
      if (anchor() !== null && e.buttons && to?.row !== anchor()) isDragged = true;
    },
    onPointerUp: (e: OnPlot) => {
      const rows = spanTo(read(e)?.row ?? null);
      if (rows) isDragged = true;
      zoom(rows);
    },
    onPointerCancel: () => setAnchor(null),
    onPointerLeave: (e: OnPlot) => {
      if (!taps || e.pointerType !== "touch") setChosen(null);
    },
    onClick: (e: MouseEvent & { currentTarget: HTMLDivElement }) => {
      if (isFinger) {
        setChosen(read(e));
        // The next touch anywhere, a scroll too, puts it away.
        document.addEventListener("pointerdown", () => setChosen(null), { once: true, capture: true });
        return;
      }
      const aimed = at();
      if (aimed && !isDragged) onPick(aimed.row, aimed.series);
    },
    onBlur: () => {
      setChosen(null);
      setAnchor(null);
    },
    onKeyDown: (e: KeyboardEvent) => {
      const now = active();
      const to = count() ? (move ?? ((key, from) => moved(key, count(), from)))(e.key, now) : undefined;
      if (to !== undefined) {
        e.preventDefault();
        setAnchor(onZoom() && e.shiftKey ? (anchor() ?? now) : null);
        setChosen({ row: to });
      } else if (e.key === "Escape") {
        if (span()) setAnchor(null);
        else setChosen(null);
      } else if (e.key === "Enter" && now !== null) {
        if (span()) zoom(span());
        else onPick(now, undefined);
      }
    },
  };
  return { active, series: () => at()?.series, span, on };
}

export type Tick = { at: number; label: string; logo?: ChartLogo; href?: string; isCurrent?: boolean };

/** The room an x label takes, centered on its point and moved in only as far as it would run past the plot (chart.css does
 * the same). Widths are counted at 8 a character (mono at the axis size). */
const span = (tick: Tick, width: number): [number, number] => {
  const w = tick.label.length * 8;
  const from = Math.max(0, Math.min(tick.at * width - w / 2, width - w));
  return [from, from + w];
};

/** Labels with 12 of air between them. When they don't all fit, every other one stays, or every third: a steady rhythm counted
 * from the last, so the last date always shows and no single one is skipped. */
export function clearLabels(ticks: Tick[], width: number): Tick[] {
  if (ticks.length < 2 || !width) return ticks;
  for (let every = 1; ; every++) {
    const shown = ticks.filter((_, i) => (ticks.length - 1 - i) % every === 0);
    const spans = shown.map((t) => span(t, width));
    if (spans.every(([from], i) => i === 0 || from - 12 >= spans[i - 1]![1])) return shown;
  }
}

/** A mark's name, at the end of its line. */
export type ChartName = { label: string; at: number; tone?: ChartTone };
/** A series in the row over the plot: its swatch as it is drawn, then its name. With a `key` it can be hidden. */
export type ChartKey = { label: string; logo?: ChartLogo; tone?: ChartTone; shade?: SeriesPaint; field?: boolean; dashed?: boolean; key?: string; isHidden?: boolean };

/** A name on a chart, after its logo or its person's picture when it has one. */
const nameWith = (logo: ChartLogo | undefined, name: string) => <><Show when={logo}>{(known) => { const mark = known(); return typeof mark === "object" ? <Avatar name={name} src={mark.src} /> : <ProviderLogo name={mark} size="icon" colored={isAgent(mark)} decorative />; }}</Show>{name}</>;

/**
 * The frame every chart draws in: value labels beside the plot, x labels under it, what each color is over it, and marks named at the end of their lines.
 * Nothing a series is called stands beside the plot, so its width is the same however long the names are.
 * The plot is measured; labels are placed in percent of it, so they sit on their lines at any size.
 */
export function ChartFrame(props: {
  /** What it draws. A heat map is of days or of hours. */
  kind: "line" | "bar" | "day" | "week" | "hour" | "presence";
  label: string;
  size: ChartSize;
  /** Beside the plot: labels and where they stand, 0 at the bottom and 1 at the top. The value axis, or a horizontal chart's names. */
  values: Tick[];
  /** Under the plot, 0 to 1 from the left. */
  xLabels: Tick[];
  /** Over the plot, in one row that wraps: what each color is. */
  keys?: ChartKey[];
  /** Presses on one of them, by its series' key. Left out, they are words. */
  onKey?: (key: string) => void;
  /** Beside the plot's end, 0 to 1 from the bottom: what the marks are called. */
  names?: ChartName[];
  /** Beside the plot's end, before the names: the labels of a second value axis. */
  endValues?: Tick[];
  /** Presses on a horizontal chart's name, by its row. */
  onValue?: (index: number) => void;
  /** A horizontal chart: names beside the plot, values under it, and a line of height for each row. */
  horizontal?: { rows: number };
  /** A presence map: how many weeks of lines it has. */
  weeks?: number;
  plotRef: (el: HTMLDivElement) => void;
  selectable: boolean;
  tip: JSX.Element;
  table: JSX.Element;
  empty: boolean;
  loading: boolean;
  /** Drawn, and waiting for other rows. */
  held?: boolean;
  /** What the plot listens to: `on` of createActive. */
  on: ReturnType<typeof createActive>["on"];
  /** Dragging across the plot chooses rows. */
  zooms: boolean;
  children: JSX.Element;
}) {
  const names = () => props.names ?? [];
  const keys = () => props.keys ?? [];
  return (
    <figure
      class="interspan-chart"
      data-size={props.size}
      data-kind={props.kind}
      data-horizontal={flag(Boolean(props.horizontal))}
      data-second={flag(Boolean(props.endValues))}
      style={props.horizontal ? { "--interspan-chart-rows": String(props.horizontal.rows) } : props.weeks ? { "--interspan-chart-weeks": String(props.weeks) } : undefined}
      aria-label={props.label}
      aria-busy={props.loading || props.held || undefined}
      data-held={flag(Boolean(props.held))}
    >
      <Show when={keys().length}>
        <div class="interspan-chart-keys" aria-hidden={props.onKey ? undefined : "true"}>
          {/* By its label, so a pressed name keeps its button, and the focus on it. */}
          <For each={keys().map((k) => k.label)}>
            {(label) => {
              const key = createMemo<ChartKey>((last) => keys().find((k) => k.label === label) ?? last ?? { label });
              const words = () => (
                <>
                  <i class="interspan-chart-swatch" data-tone={key().tone} data-shade={key().shade} data-field={flag(key().field)} data-dashed={flag(key().dashed || key().isHidden)} />
                  {nameWith(key().logo, label)}
                </>
              );
              return (
                <Show when={key().key !== undefined && props.onKey} fallback={<span class="interspan-chart-key">{words()}</span>}>
                  <button type="button" class="interspan-chart-key" aria-pressed={!key().isHidden} onClick={() => props.onKey?.(key().key ?? "")}>
                    {words()}
                  </button>
                </Show>
              );
            }}
          </For>
        </div>
      </Show>
      <div class="interspan-chart-values" aria-hidden={props.values.some((t) => t.href) ? undefined : "true"}>
        {/* Every label again, unseen and with no height, sizes the column; the seen ones stand on their lines. */}
        <span class="interspan-chart-sizer" aria-hidden="true">
          <For each={props.values}>{(t) => <span>{nameWith(t.logo, t.label)}</span>}</For>
        </span>
        <Show when={!props.loading}>
          <For each={props.values}>
            {(t, i) => (
              <Show
                when={t.href}
                fallback={
                  <span class="interspan-chart-value" data-current={flag(t.isCurrent)} data-pressed={flag(Boolean(props.onValue))} onClick={() => props.onValue?.(i())} style={{ bottom: `${t.at * 100}%` }}>
                    {nameWith(t.logo, t.label)}
                  </span>
                }
              >
                <Anchor class="interspan-chart-value" href={t.href ?? ""} aria-current={t.isCurrent || undefined} title={t.label} style={{ bottom: `${t.at * 100}%` }}>
                  {nameWith(t.logo, t.label)}
                </Anchor>
              </Show>
            )}
          </For>
        </Show>
      </div>
      <div
        ref={props.plotRef}
        class="interspan-chart-plot"
        tabIndex={props.empty || props.loading ? undefined : 0}
        role={props.empty || props.loading ? undefined : "application"}
        aria-roledescription="chart"
        aria-label={props.empty || props.loading ? undefined : say(props.zooms ? "{label}. Arrow keys move along it, with Shift choose a range, and Enter zooms." : "{label}. Arrow keys move along it.", { label: props.label })}
        data-selectable={flag(props.selectable)}
        data-zooms={flag(props.zooms)}
        {...props.on}
      >
        <Show when={!props.loading}>{props.children}</Show>
        <Show when={props.empty && !props.loading}>
          <p class="interspan-chart-empty">{say("No data")}</p>
        </Show>
        {props.tip}
      </div>
      <Show when={props.endValues}>
        {(ticks) => (
          <div class="interspan-chart-values" data-end="" aria-hidden="true">
            <span class="interspan-chart-sizer">
              <For each={ticks()}>{(t) => <span>{t.label}</span>}</For>
            </span>
            <Show when={!props.loading}>
              <For each={ticks()}>
                {(t) => (
                  <span class="interspan-chart-value" style={{ bottom: `${t.at * 100}%` }}>
                    {t.label}
                  </span>
                )}
              </For>
            </Show>
          </div>
        )}
      </Show>
      <Show when={names().length}>
        <div class="interspan-chart-names" aria-hidden="true">
          <span class="interspan-chart-sizer">
            <For each={names()}>{(n) => <span>{n.label}</span>}</For>
          </span>
          <Show when={!props.loading}>
            <For each={names()}>
              {(n) => (
                <span class="interspan-chart-name" data-tone={n.tone} style={{ bottom: `${n.at * 100}%` }}>
                  {n.label}
                </span>
              )}
            </For>
          </Show>
        </div>
      </Show>
      <div class="interspan-chart-axis" aria-hidden="true">
        <Show when={!props.loading}>
          <For each={props.xLabels}>
            {(t) => (
              <span class="interspan-chart-tick" style={{ "--interspan-chart-at": t.at }}>
                {t.label}
              </span>
            )}
          </For>
        </Show>
      </div>
      {props.table}
    </figure>
  );
}

/** Names placed at their line's end, pushed apart so none overlaps, and kept inside the plot. */
export function spreadNames<T extends { at: number }>(names: T[], height: number, lineHeight: number): T[] {
  if (!height) return names;
  const gap = lineHeight / height;
  const sorted = [...names].sort((a, b) => a.at - b.at);
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1] as T;
    const cur = sorted[i] as T;
    if (cur.at - prev.at < gap) cur.at = prev.at + gap;
  }
  const over = (sorted.at(-1)?.at ?? 0) - (1 - gap / 2);
  if (over > 0) for (const n of sorted) n.at -= over;
  const under = gap / 2 - (sorted[0]?.at ?? 0);
  if (under > 0) for (const n of sorted) n.at += under;
  return sorted;
}

export type TipRow = { name: string; logo?: ChartLogo; value: string; tone?: ChartTone; shade?: SeriesPaint; field?: boolean; dashed?: boolean; total?: boolean; isAimed?: boolean; /** Its name has no swatch: the chart has no color for it. */ isPlain?: boolean };

/** The tooltip: the x value, then each series' exact value. It sits beside the point, flipping to stay in the plot. */
export function ChartTip(props: {
  title: string;
  logo?: ChartLogo;
  rows: TipRow[];
  /** Where the point is, 0 to 1 across the plot. */
  at: number;
  /** For a horizontal chart, where the bar is, 0 to 1 down the plot. */
  down?: number;
}) {
  let tip!: HTMLDivElement;
  // Kept inside the chart: if the sheet runs past either side of the figure, it moves back in by as much.
  createEffect(() => {
    void [props.at, props.down, props.title, props.rows];
    const figure = tip.closest(".interspan-chart");
    if (!figure) return;
    tip.style.marginInlineStart = "";
    const t = tip.getBoundingClientRect();
    const f = figure.getBoundingClientRect();
    const shift = (t.left < f.left ? f.left - t.left : t.right > f.right ? f.right - t.right : 0) / zoomAt(tip);
    tip.style.marginInlineStart = shift ? `${shift}px` : "";
  });
  return (
    <div
      ref={tip}
      class="interspan-chart-tip"
      role="status"
      data-side={props.at > 0.6 ? "start" : "end"}
      style={{ left: `${props.at * 100}%`, top: props.down === undefined ? undefined : `${props.down * 100}%` }}
      data-down={flag(props.down !== undefined)}
    >
      <p class="interspan-chart-tip-title">{nameWith(props.logo, props.title)}</p>
      <Show when={props.rows.length}>
      <table>
        <tbody>
          {/* By place, not name: the rows change order with their values, and moving one restyles the whole chart. */}
          <Index each={props.rows}>
            {(r) => (
              <tr data-total={flag(r().total)} data-aimed={flag(r().isAimed)}>
                <Show when={r().name}>
                  <th scope="row">
                    <Show when={!r().total && !r().isPlain}>
                      <i class="interspan-chart-swatch" data-tone={r().tone} data-shade={r().shade} data-field={flag(r().field)} data-dashed={flag(r().dashed)} />
                    </Show>
                    {nameWith(r().logo, r().name)}
                  </th>
                </Show>
                <td data-alone={flag(!r().name)}>{r().value}</td>
              </tr>
            )}
          </Index>
        </tbody>
      </table>
      </Show>
    </div>
  );
}

/** The numbers behind a chart, as a table a screen reader can walk. */
export function ChartTable<R extends Row>(props: { label: string; rows: readonly R[]; xLabel: (row: R, i: number) => string; series: (Series & { format?: ChartFormat })[]; format: ChartFormat }) {
  const walked = createMemo(() => walkedRows(props.label, props.rows));
  return (
    // A table keeps its content's width whatever width it is given, so the hiding box is a div around it.
    <div class="interspan-visually-hidden">
      <table>
        <caption>{walked().caption}</caption>
        <thead>
          <tr>
            <td />
            <For each={props.series}>{(s) => <th scope="col">{s.name || props.label}</th>}</For>
          </tr>
        </thead>
        <tbody>
          <For each={walked().rows}>
            {({ row, at }) => (
              <tr>
                <th scope="row">{props.xLabel(row, at)}</th>
                <For each={props.series}>{(s) => <td>{exact(valueAt(row, s.key), s.format ?? props.format)}</td>}</For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}

/** How many labels fit across a width, at one every so many characters of label. */
export const fit = (width: number, chars: number) => Math.max(2, Math.floor(width / (chars * 8 + 32)));
