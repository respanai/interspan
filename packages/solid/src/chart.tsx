import { createMemo, createEffect, createSignal, For, onCleanup, onMount, Show, type Accessor, type JSX } from "solid-js";
import { flag } from "./flag";
import type { ProviderName } from "./provider-logo";

// What every chart shares: the shape of its data, its numbers, its axes, its tooltip and its frame.
// A chart takes rows and reports clicks. It never fetches, filters or keeps time ranges: that is the app's.

import { exact, type ChartFormat, type ChartTone } from "./chart-format";
import { zoomAt } from "./zoom";
export { compact, exact, matchScale, niceStep, tickFormatter, valueScale, type ChartFormat, type ChartTone, type Scale } from "./chart-format";
export type ChartSize = "small" | "large";

type Row = object;
/** The keys of a row whose values are numbers (or missing). */
export type NumberKey<R extends Row> = { [K in keyof R]-?: R[K] extends number | null | undefined ? K : never }[keyof R] & string;
/** The keys of a row whose values can stand on an axis: dates, ISO date strings, numbers or names. */
export type AxisKey<R extends Row> = { [K in keyof R]-?: R[K] extends string | number | Date ? K : never }[keyof R] & string;

/**
 * One series. `previous` names the key of the same measure a period earlier, drawn dashed behind it.
 * Its color comes from what it is. `tone`: an outcome (good, at risk, failed). `brand`: a provider's own color.
 * Otherwise one series is ink, and two or more (or one beside providers) are told apart by the series colors, the first being yours;
 * past five, the rest are gray.
 */
export type ChartSeries<R extends Row> = { key: NumberKey<R>; name: string; tone?: ChartTone; brand?: ProviderName; previous?: NumberKey<R> };

/** How a series is drawn: a shade of ink (0 strongest), a series color (s1 to s5, s6 is the gray of the rest), or a provider's color. */
export type SeriesPaint = 0 | 1 | 2 | 3 | 4 | "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | ProviderName;
/** A line across the chart at a value: a limit, a goal, an average. */
export type ChartMark = { value: number; label: string; tone?: ChartTone };

export type ChartProps<R extends Row> = {
  /** The rows, in order along the x axis. Left out while loading: the chart keeps its box and shows nothing. */
  data: readonly R[] | undefined;
  /** Other rows are on their way. The ones shown go faint and keep their place. */
  loading?: boolean;
  x: AxisKey<R>;
  /** One key, or the series to draw. */
  y: NumberKey<R> | readonly ChartSeries<R>[];
  /** What the chart is, for screen readers and the data table behind it. */
  label: string;
  format?: ChartFormat;
  size?: ChartSize;
  marks?: readonly ChartMark[];
  /** The last row is a period still running: drawn lighter, and called so far. */
  partial?: boolean;
  /** A point or bar pressed, or Enter on the one in focus. */
  onSelect?: (row: R) => void;
  /** The keys of the series that are not drawn. The axis follows what is left. */
  hidden?: readonly string[];
  /** Given, a series' name is a button that hides it, or shows it again. The last one shown stays. */
  onHiddenChange?: (hidden: string[]) => void;
};

export type Series = { key: string; name: string; tone: ChartTone | undefined; previous: string | undefined; shade: SeriesPaint };

export function seriesOf<R extends Row>(y: ChartProps<R>["y"]): Series[] {
  // A lone key has no name to show: its tooltip gives the value alone.
  const list: readonly ChartSeries<R>[] = typeof y === "string" ? [{ key: y, name: "" }] : (y as readonly ChartSeries<R>[]);
  // Series that are neither outcomes nor providers take the series colors when there are two of them or more, or when one
  // stands beside providers (yours against theirs). A lone series is ink.
  const plain = list.filter((s) => !s.tone && !s.brand).length;
  const isCategory = plain >= 2 || (plain === 1 && list.some((s) => s.brand));
  let slot = 0;
  return list.map((s, i) => {
    const shade: SeriesPaint = s.brand ?? (isCategory && !s.tone ? (`s${Math.min(++slot, 6)}` as SeriesPaint) : (Math.min(i, 4) as SeriesPaint));
    return { key: s.key, name: s.name, tone: s.tone, previous: s.previous, shade };
  });
}

/** What is hidden once a name has been pressed. The last series shown stays. */
export function hiddenAfter(series: readonly Series[], hidden: readonly string[], key: string): string[] {
  const now = series.filter((s) => hidden.includes(s.key)).map((s) => s.key);
  if (now.includes(key)) return now.filter((k) => k !== key);
  return now.length + 1 < series.length ? [...now, key] : now;
}

export const valueAt = (row: Row, key: string): number | null => {
  const v = (row as Record<string, unknown>)[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};

// ——— The x axis ———

export type XKind = "time" | "number" | "name";
const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;

export function xKindOf(rows: readonly Row[], key: string): XKind {
  const values = rows.map((r) => (r as Record<string, unknown>)[key]);
  if (values.length && values.every((v) => v instanceof Date || (typeof v === "string" && ISO_DATE.test(v)))) return "time";
  if (values.length && values.every((v) => typeof v === "number")) return "number";
  return "name";
}

/** A date with no time ("2026-12-09") is that day where the reader is, as the ticks and labels count days: the browser
   would read it as midnight in London, which is the evening before in America, and every point would sit a day early. */
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
function timeOf(v: string) {
  const m = DATE_ONLY.exec(v);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime() : Date.parse(v);
}

/** The x value as a number on its axis: a time in ms, the number itself, or the row's place. */
export function xNumber(row: Row, key: string, kind: XKind, index: number): number {
  const v = (row as Record<string, unknown>)[key];
  if (kind === "time") return v instanceof Date ? v.getTime() : timeOf(String(v));
  if (kind === "number") return Number(v);
  return index;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** The step between rows, so a time reads at the grain it was counted in. */
export const stepOf = (times: readonly number[]) => {
  let step = Infinity;
  for (let i = 1; i < times.length; i++) step = Math.min(step, (times[i] ?? 0) - (times[i - 1] ?? 0));
  return Number.isFinite(step) && step > 0 ? step : DAY;
};

const dateFormat = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", options);
const MONTH_DAY = dateFormat({ month: "short", day: "numeric" });
const MONTH_YEAR = dateFormat({ month: "short", year: "numeric" });
const MONTH_LONG = dateFormat({ month: "long", year: "numeric" });
const MONTH = dateFormat({ month: "short" });
const FULL_DATE = dateFormat({ month: "short", day: "numeric", year: "numeric" });
const TIME = dateFormat({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** A time in a tooltip, at the grain of the data: Dec 12, 14:00 / Dec 12, 2026 / December 2026. */
export function longTime(t: number, step: number) {
  const d = new Date(t);
  if (step < DAY) return `${MONTH_DAY.format(d)}, ${TIME.format(d)}`;
  if (step >= 28 * DAY) return MONTH_LONG.format(d);
  return FULL_DATE.format(d);
}

/** A time under the axis. Midnight in an hourly axis shows the day, January in a monthly one the year. */
export function shortTime(t: number, interval: number, spansYears: boolean) {
  const d = new Date(t);
  if (interval < DAY) return d.getHours() === 0 && d.getMinutes() === 0 ? MONTH_DAY.format(d) : TIME.format(d);
  if (interval >= 28 * DAY) return spansYears || d.getMonth() === 0 ? MONTH_YEAR.format(d) : MONTH.format(d);
  return MONTH_DAY.format(d);
}

const FIXED = [MINUTE, 5 * MINUTE, 15 * MINUTE, 30 * MINUTE, HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY, 7 * DAY, 14 * DAY];
const MONTHS = [1, 3, 6, 12];

/** Round local times from lo to hi, at most `most` of them: whole hours, midnights, Mondays, firsts of the month.
    Where fewer than two round times fall in the range, the first and last times stand instead. */
export function timeTicks(lo: number, hi: number, most: number): { ticks: number[]; interval: number } {
  const round = roundTimes(lo, hi, most);
  return round.ticks.length >= 2 ? round : { ticks: hi > lo ? [lo, hi] : [lo], interval: round.interval };
}

function roundTimes(lo: number, hi: number, most: number): { ticks: number[]; interval: number } {
  const span = hi - lo;
  const fixed = FIXED.find((i) => span / i <= most);
  if (fixed) {
    const start = new Date(lo);
    if (fixed < DAY) {
      start.setMinutes(0, 0, 0);
    } else {
      start.setHours(0, 0, 0, 0);
      if (fixed === 7 * DAY || fixed === 14 * DAY) start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    }
    const ticks: number[] = [];
    for (const d = start; d.getTime() <= hi; ) {
      if (d.getTime() >= lo) ticks.push(d.getTime());
      if (fixed < DAY) d.setTime(d.getTime() + fixed);
      else d.setDate(d.getDate() + fixed / DAY);
    }
    // Hours step from the first whole hour, so 3-hourly ticks fall on 0, 3, 6 rather than wherever the data starts.
    const aligned = fixed < DAY && fixed >= HOUR ? ticks.filter((t) => new Date(t).getHours() % (fixed / HOUR) === 0) : ticks;
    return { ticks: aligned.length ? aligned : ticks, interval: fixed };
  }
  const months = MONTHS.find((m) => span / (m * 30 * DAY) <= most) ?? 12 * Math.ceil(span / (365 * DAY) / most);
  const d = new Date(lo);
  d.setHours(0, 0, 0, 0);
  d.setDate(1);
  d.setMonth(Math.ceil(d.getMonth() / months) * months);
  const ticks: number[] = [];
  for (; d.getTime() <= hi; d.setMonth(d.getMonth() + months)) if (d.getTime() >= lo) ticks.push(d.getTime());
  return { ticks, interval: months * 30 * DAY };
}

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

/** Which row is in focus: under the pointer, or moved to with the arrow keys. */
export function createActive(count: Accessor<number>, onPick: (index: number) => void) {
  const [chosen, setActive] = createSignal<number | null>(null);
  // Fewer rows than before: a row that is gone is not in focus.
  const active = () => {
    const at = chosen();
    return at !== null && at < count() ? at : null;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const n = count();
    if (!n) return;
    const now = active();
    const to: Record<string, () => number> = {
      ArrowRight: () => Math.min(n - 1, (now ?? -1) + 1),
      ArrowDown: () => Math.min(n - 1, (now ?? -1) + 1),
      ArrowLeft: () => Math.max(0, (now ?? n) - 1),
      ArrowUp: () => Math.max(0, (now ?? n) - 1),
      Home: () => 0,
      End: () => n - 1,
    };
    const move = to[e.key];
    if (move) {
      e.preventDefault();
      setActive(move());
    } else if (e.key === "Escape") {
      setActive(null);
    } else if (e.key === "Enter" && now !== null) {
      onPick(now);
    }
  };
  return { active, setActive, onKeyDown };
}

export type Tick = { at: number; label: string; href?: string; isCurrent?: boolean };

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

/** A name at the end of its line: a mark's, or a series' (`key`), which can be hidden. */
export type ChartName = { label: string; at: number; tone?: ChartTone; shade?: SeriesPaint; mark?: boolean; key?: string; isHidden?: boolean };

/**
 * The frame every chart draws in: value labels beside the plot, x labels under it, names and marks at the end of their lines.
 * The plot is measured; labels are placed in percent of it, so they sit on their lines at any size.
 */
export function ChartFrame(props: {
  kind: "line" | "bar";
  label: string;
  size: ChartSize;
  /** Beside the plot: labels and where they stand, 0 at the bottom and 1 at the top. The value axis, or a horizontal chart's names. */
  values: Tick[];
  /** Under the plot, 0 to 1 from the left. */
  xLabels: Tick[];
  /** Beside the plot's end, 0 to 1 from the bottom. */
  names?: ChartName[];
  /** Presses on a name, by its series' key. Left out, names are words. */
  onName?: (key: string) => void;
  /** Beside the plot's end, before the names: the labels of a second value axis. */
  endValues?: Tick[];
  /** Presses on a horizontal chart's name, by its row. */
  onValue?: (index: number) => void;
  /** A horizontal chart: names beside the plot, values under it, and a line of height for each row. */
  horizontal?: { rows: number };
  plotRef: (el: HTMLDivElement) => void;
  selectable: boolean;
  tip: JSX.Element;
  table: JSX.Element;
  empty: boolean;
  loading: boolean;
  /** Drawn, and waiting for other rows. */
  held?: boolean;
  onKeyDown: (e: KeyboardEvent) => void;
  onPointerMove: (e: PointerEvent & { currentTarget: HTMLDivElement }) => void;
  onPointerLeave: () => void;
  onClick: () => void;
  onBlur: () => void;
  children: JSX.Element;
}) {
  const names = () => props.names ?? [];
  return (
    <figure
      class="interspan-chart"
      data-size={props.size}
      data-kind={props.kind}
      data-horizontal={flag(Boolean(props.horizontal))}
      data-second={flag(Boolean(props.endValues))}
      style={props.horizontal ? { "--interspan-chart-rows": String(props.horizontal.rows) } : undefined}
      aria-label={props.label}
      aria-busy={props.loading || props.held || undefined}
      data-held={flag(Boolean(props.held))}
    >
      <div class="interspan-chart-values" aria-hidden={props.values.some((t) => t.href) ? undefined : "true"}>
        {/* Every label again, unseen and with no height, sizes the column; the seen ones stand on their lines. */}
        <span class="interspan-chart-sizer" aria-hidden="true">
          <For each={props.values}>{(t) => <span>{t.label}</span>}</For>
        </span>
        <Show when={!props.loading}>
          <For each={props.values}>
            {(t, i) => (
              <Show
                when={t.href}
                fallback={
                  <span class="interspan-chart-value" data-current={flag(t.isCurrent)} data-pressed={flag(Boolean(props.onValue))} onClick={() => props.onValue?.(i())} style={{ bottom: `${t.at * 100}%` }}>
                    {t.label}
                  </span>
                }
              >
                <a class="interspan-chart-value" href={t.href} aria-current={t.isCurrent || undefined} title={t.label} style={{ bottom: `${t.at * 100}%` }}>
                  {t.label}
                </a>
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
        aria-label={props.empty || props.loading ? undefined : `${props.label}. Arrow keys move along it.`}
        data-selectable={flag(props.selectable)}
        onKeyDown={(e) => props.onKeyDown(e)}
        onPointerMove={(e) => props.onPointerMove(e)}
        onPointerDown={(e) => props.onPointerMove(e)}
        onPointerLeave={() => props.onPointerLeave()}
        onClick={() => props.onClick()}
        onBlur={() => props.onBlur()}
      >
        <Show when={!props.loading}>{props.children}</Show>
        <Show when={props.empty && !props.loading}>
          <p class="interspan-chart-empty">No data</p>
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
        <div class="interspan-chart-names" aria-hidden={props.onName ? undefined : "true"}>
          <span class="interspan-chart-sizer" aria-hidden="true">
            <For each={names()}>{(n) => <span>{n.label}</span>}</For>
          </span>
          <Show when={!props.loading}>
            {/* By its label, so a pressed name keeps its button, and the focus on it, as the others move. */}
            <For each={names().map((n) => n.label)}>
              {(label) => {
                const name = createMemo<ChartName>((last) => names().find((n) => n.label === label) ?? last ?? { label, at: 0 });
                return (
                  <Show
                    when={name().key !== undefined && props.onName}
                    fallback={
                      <span class="interspan-chart-name" data-tone={name().tone} data-shade={name().shade} data-mark={flag(name().mark)} style={{ bottom: `${name().at * 100}%` }}>
                        {label}
                      </span>
                    }
                  >
                    <button type="button" class="interspan-chart-name" aria-pressed={!name().isHidden} data-tone={name().tone} data-shade={name().shade} style={{ bottom: `${name().at * 100}%` }} onClick={() => props.onName?.(name().key ?? "")}>
                      {label}
                    </button>
                  </Show>
                );
              }}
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

/** Names that are pressed stand this far apart, a target each. */
export const NAME_TARGET = 24;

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

export type TipRow = { name: string; value: string; tone?: ChartTone; shade?: SeriesPaint; field?: boolean; dashed?: boolean; total?: boolean };

/** The tooltip: the x value, then each series' exact value. It sits beside the point, flipping to stay in the plot. */
export function ChartTip(props: {
  title: string;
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
      <p class="interspan-chart-tip-title">{props.title}</p>
      <table>
        <tbody>
          <For each={props.rows}>
            {(r) => (
              <tr data-total={flag(r.total)}>
                <Show when={r.name}>
                  <th scope="row">
                    <Show when={!r.total}>
                      <i class="interspan-chart-swatch" data-tone={r.tone} data-shade={r.shade} data-field={flag(r.field)} data-dashed={flag(r.dashed)} />
                    </Show>
                    {r.name}
                  </th>
                </Show>
                <td data-alone={flag(!r.name)}>{r.value}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}

/** The numbers behind a chart, as a table a screen reader can walk. */
export function ChartTable<R extends Row>(props: { label: string; rows: readonly R[]; xLabel: (row: R, i: number) => string; series: (Series & { format?: ChartFormat })[]; format: ChartFormat }) {
  return (
    // A table keeps its content's width whatever width it is given, so the hiding box is a div around it.
    <div class="interspan-visually-hidden">
      <table>
        <caption>{props.label}</caption>
        <thead>
          <tr>
            <td />
            <For each={props.series}>{(s) => <th scope="col">{s.name || props.label}</th>}</For>
          </tr>
        </thead>
        <tbody>
          <For each={props.rows}>
            {(row, i) => (
              <tr>
                <th scope="row">{props.xLabel(row, i())}</th>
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
