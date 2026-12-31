import { createMemo, Index, Show } from "solid-js";
import {
  ChartFrame,
  clearLabels,
  clockOf,
  compactColumn,
  ChartTable,
  ChartTip,
  createActive,
  exact,
  fit,
  hiddenAfter,
  matchScale,
  NAME_TARGET,
  seriesOf,
  spreadNames,
  stepOf,
  tableSeries,
  tickFormatter,
  valueAt,
  valueScale,
  xKindOf,
  xNumber,
  type ChartName,
  type Series,
  type ChartFormat,
  type ChartProps,
  type NumberKey,
  type ChartSeries,
  type Tick,
  type TipRow,
} from "./chart";
import type { ChartLogo } from "./chart";
import { createPlot } from "./line-chart";
import { say } from "./words";
import { highest, lonePoints, pathOf } from "./chart-format";
import { useTimeZone } from "./time-zone";

/** A line over the bars, at the middle of each. With a `format` of its own it is another kind of number, and is read off a second axis at the end. */
export type BarChartLine<R extends object> = Omit<ChartSeries<R>, "previous"> & { format?: ChartFormat };

/** The keys of a row whose values are addresses, or missing. */
type LinkKey<R extends object> = { [K in keyof R]-?: R[K] extends string | null | undefined ? K : never }[keyof R] & string;

/** The keys of a row whose values are providers or people's pictures, or missing. */
type LogoKey<R extends object> = { [K in keyof R]-?: R[K] extends ChartLogo | null | undefined ? K : never }[keyof R] & string;

type Standing<R extends object> = {
  horizontal?: false;
  /** A series drawn as a line over the bars. */
  line?: BarChartLine<R>;
  href?: never;
  logo?: never;
  current?: never;
  values?: never;
};
type Lying<R extends object> = {
  /** Names down the side, one bar to a line: a ranking. */
  horizontal: true;
  line?: never;
  /** The key of where a row leads. Its name is a link, and a press on its bar follows it. */
  href?: LinkKey<R>;
  /** The key of the provider whose logo stands before a row's name, whose model or agent it is, or of a person's picture: `{ src }`. */
  logo?: LogoKey<R>;
  /** The `x` of the row chosen, which stays marked. */
  current?: string | number | null;
  /** Each bar's value at its end of the chart, in place of the axis. */
  values?: boolean;
  onZoom?: never;
};
export type BarChartProps<R extends object> = ChartProps<R> & (Standing<R> | Lying<R>);

const NO_HIDDEN: readonly string[] = [];

/**
 * A bar for each row: comparison across names, or counts per period. Two or more series stack, as parts of one whole;
 * values under zero hang below the line. A `line` runs over them. `horizontal` lays long names down the side, one bar to a line,
 * and names its series over them.
 */
export function BarChart<R extends object>(props: BarChartProps<R>) {
  const plot = createPlot();
  const around = useTimeZone();
  let element: HTMLDivElement | undefined;
  const rows = () => props.data ?? [];
  const logoOf = (row: R) => (props.logo && ((row as Record<string, unknown>)[props.logo] as ChartLogo | null | undefined)) || undefined;
  const hrefOf = (row: R) => (props.href && ((row as Record<string, unknown>)[props.href] as string | null | undefined)) || undefined;
  const pick = (i: number, key?: string) => {
    const row = rows()[i];
    if (!row) return;
    const all = view().all;
    props.onSelect?.(row, (all.length === 1 ? all[0]?.key : key) as NumberKey<R> | undefined);
    // The name is the link, so the app's own routing sees the press.
    if (hrefOf(row)) element?.closest(".interspan-chart")?.querySelectorAll<HTMLElement>(".interspan-chart-values:not([data-end]) > .interspan-chart-value")[i]?.click();
  };
  // Everything drawn follows from the rows, the options and the plot's size: worked out once per change.
  const view = createMemo(() => {
    const format = props.format ?? "count";
    const size = props.size ?? "large";
    const horizontal = Boolean(props.horizontal);
    const data = rows();
    const parts = seriesOf(props.y);
    const over: (Series & { format?: ChartFormat }) | undefined = props.line && { ...props.line, tone: props.line.tone, previous: undefined, shade: props.line.brand ?? 0 };
    const all = over ? [...parts, over] : parts;
    const hidden = props.hidden ?? NO_HIDDEN;
    const series = parts.filter((s) => !hidden.includes(s.key));
    const line = over && !hidden.includes(over.key) ? over : undefined;
    const clock = clockOf(props.timeZone, around());
    const kind = xKindOf(data, props.x);
    const xs = data.map((r, i) => xNumber(r, props.x, kind, i, clock));
    const step = kind === "time" ? stepOf(xs) : 1;
    const n = data.length;
    const { width: W, height: H } = plot.box();

    // Each segment's start and end. Positive values stack up from zero, negative ones down from it.
    const segments = data.map((r) =>
      series.reduce<{ up: number; down: number; parts: { from: number; to: number }[] }>(
        (acc, s) => {
          const v = valueAt(r, s.key) ?? 0;
          const from = v >= 0 ? acc.up : acc.down;
          const to = from + v;
          if (v >= 0) acc.up = to;
          else acc.down = to;
          acc.parts.push({ from, to });
          return acc;
        },
        { up: 0, down: 0, parts: [] },
      ),
    );
    const values = segments.flatMap((s) => [s.up, s.down]);
    const lineValues = line ? data.map((r) => valueAt(r, line.key)).filter((v): v is number => v !== null) : [];
    // A line of the bars' own kind of number shares their axis.
    if (line && !line.format) values.push(...lineValues);
    for (const m of props.marks ?? []) values.push(m.value);
    // Lying down, the values run across: as many ticks as the width holds, up to the usual four.
    const count = horizontal ? Math.max(2, Math.min(size === "small" ? 3 : 4, Math.floor(W / 80))) : size === "small" ? 3 : 4;
    const scale = valueScale(values, count, format);
    const fmt = tickFormatter(scale, format);
    const valueAtAxis = (v: number) => (v - scale.lo) / (scale.hi - scale.lo);
    // The run of the bars and the reach of their values, in pixels, whichever way the chart lies.
    const run = horizontal ? H : W;
    const reach = horizontal ? W : H;
    const band = n ? run / n : 0;
    // Two fifths of each band is gap, never under a pixel and a half, and no bar is over 40: a week of days is seven bars, not
    // seven blocks.
    const parted = Math.min(40, band - Math.max(1.5, band * 0.4));
    // The hairline around a bar takes a pixel of it. Where that would leave less than one, the bars close up instead.
    const isDense = n > 0 && parted < 2;
    const thickness = isDense ? Math.max(1, band) : parted;
    const bandStart = (i: number) => i * band + (band - thickness) / 2;
    const toPx = (v: number) => valueAtAxis(v) * reach;
    const second = line?.format ? matchScale(lineValues, scale, line.format) : undefined;
    const lineAt = (v: number) => (second ? (v - second.lo) / (second.hi - second.lo) : valueAtAxis(v));
    const secondFmt = second && line?.format ? tickFormatter(second, line.format) : undefined;
    // At the plot's end: a second axis, or the value of each bar lying down.
    const endValues: Tick[] | undefined = props.values
      ? compactColumn(segments.map((s) => s.up + s.down), format).map((label, i) => ({ at: 1 - (i + 0.5) / n, label }))
      : second && secondFmt
        ? second.ticks.map((t) => ({ at: lineAt(t), label: secondFmt(t) }))
        : undefined;
    const linePoints = line ? data.map((r, i) => {
      const v = valueAt(r, line.key);
      return v === null ? null : { x: (i + 0.5) * band, y: (1 - lineAt(v)) * H, at: lineAt(v) };
    }) : [];
    const linePlaces = linePoints.map((p) => p && ([p.x, p.y] as const));
    const linePath = (from: number, to: number) => pathOf(linePlaces.slice(from, to));

    /** What a row is called. Its zone is left off where the words beside it say it. */
    const xLabelOf = (row: R, i: number, isZoned = true) => (kind === "time" ? clock[isZoned ? "zonedTime" : "longTime"](xs[i] ?? 0, step) : String((row as Record<string, unknown>)[props.x]));
    const isCurrent = (row: R) => props.current !== undefined && props.current !== null && (row as Record<string, unknown>)[props.x] === props.current;
    const valueTicks: Tick[] = scale.ticks.map((t) => ({ at: valueAtAxis(t), label: fmt(t) }));
    const rowTicks: Tick[] = (() => {
      if (!run || !n) return [];
      // Down the side every name has its line; under the plot, as many as fit, on round times where the rows are times.
      if (horizontal) return data.map((r, i) => ({ at: 1 - (i + 0.5) / n, label: xLabelOf(r, i, false), logo: logoOf(r), href: hrefOf(r), isCurrent: isCurrent(r) }));
      const hours = kind === "time" ? clock.hourLabels(xs, step, fit(W, 6)) : [];
      if (hours.length) return hours.map(({ row, label }) => ({ at: (row + 0.5) / n, label }));
      if (kind === "time" && n > 1) {
        // Every bar gets its date while they fit, then every other, every third: a steady rhythm counted from the last bar, never a skip.
        const spansYears = clock.yearOf(xs[0] ?? 0) !== clock.yearOf(xs.at(-1) ?? 0);
        const labelOf = (i: number, every: number) => clock.shortTime(xs[i] ?? 0, step * every, spansYears);
        // A label needs its characters (mono, 8 each at the axis size) and 40 of air before the next. A sparser rhythm can
        // name the month too ("Dec 13" for "13"), so each rhythm is measured with its own labels.
        const shown = (every: number) => data.flatMap((_, i) => ((n - 1 - i) % every === 0 ? [i] : []));
        let every = 1;
        const ticksAt = (every: number): Tick[] => shown(every).map((i) => ({ at: (i + 0.5) / n, label: labelOf(i, every) }));
        // The last label moves in from the plot's end, so a rhythm must leave it that room too.
        const isTight = (every: number) => {
          const ticks = ticksAt(every);
          return (W / n) * every < highest(ticks.map((t) => t.label.length)) * 8 + 40 || clearLabels(ticks, W).length < ticks.length;
        };
        while (every < n && isTight(every)) every++;
        return ticksAt(every);
      }
      const longest = highest(data.map((r, i) => xLabelOf(r, i).length));
      const every = Math.ceil(n / fit(W, longest));
      return data.flatMap((r, i) => (i % every === 0 ? [{ at: (i + 0.5) / n, label: xLabelOf(r, i) }] : []));
    })();

    const names = (() => {
      const list: ChartName[] = [];
      if (all.length > 1 && n) {
        // Every series drawn is named, over the bars that lie down and else at its place in the last bar, though its part there may be nothing.
        const last = segments[n - 1]?.parts ?? [];
        series.forEach((s, k) => {
          const p = last[k];
          if (p && s.name && segments.some((bar) => bar.parts[k]?.from !== bar.parts[k]?.to)) list.push({ key: s.key, label: s.name, logo: s.logo, at: valueAtAxis((p.from + p.to) / 2), tone: s.tone, shade: s.shade });
        });
      }
      const end = linePoints.findLast((p) => p !== null);
      if (line && end) list.push({ key: line.key, label: line.name, logo: line.logo, at: end.at, tone: line.tone, shade: line.shade });
      // A hidden series waits at the foot of the names, to be shown again.
      if (props.onHiddenChange) for (const s of all) if (hidden.includes(s.key)) list.push({ key: s.key, label: s.name, logo: s.logo, at: 0, isHidden: true });
      if (!horizontal) for (const m of props.marks ?? []) list.push({ label: m.label, at: valueAtAxis(m.value), tone: m.tone, mark: true });
      return horizontal ? list : spreadNames(list, H, props.onHiddenChange ? Math.max(NAME_TARGET, plot.line()) : plot.line() * 0.8);
    })();

    const rect = (i: number, from: number, to: number) => {
      const a = toPx(Math.min(from, to));
      const b = toPx(Math.max(from, to));
      return horizontal
        ? { x: a, y: bandStart(i), width: Math.max(0, b - a), height: thickness }
        : { x: bandStart(i), y: H - b, width: thickness, height: Math.max(0, b - a) };
    };
    const bars = data.map((_, i) => ({
      partial: Boolean(props.partial && i === n - 1),
      parts: series.flatMap((s, k) => {
        const p = segments[i]?.parts[k];
        return p && p.from !== p.to ? [{ s, ...rect(i, p.from, p.to) }] : [];
      }),
    }));
    // Where a part of a bar or the line is under the pointer, along the values.
    const seriesAt = (i: number, x: number, y: number) => {
      const point = linePoints[i];
      if (line && point && Math.hypot(point.x - x, point.y - y) <= 12) return line.key;
      const at = horizontal ? x : H - y;
      return series.find((_, k) => {
        const p = segments[i]?.parts[k];
        return p && at >= toPx(Math.min(p.from, p.to)) && at < toPx(Math.max(p.from, p.to));
      })?.key;
    };
    const axisAt = (v: number) => Math.round(horizontal ? toPx(v) : H - toPx(v)) + 0.5;
    const grid = (props.values ? [] : scale.ticks).map((t) => ({ t, at: axisAt(t) }));
    const marks = (props.marks ?? []).map((m) => ({ m, at: axisAt(m.value) }));

    const currentAt = horizontal ? data.findIndex(isCurrent) : -1;
    const settled = props.partial && n > 1 ? n - 1 : n;
    const linePaths = line ? { settled: linePath(0, settled), partial: settled < n ? linePath(n - 2, n) : null, lone: lonePoints(linePlaces) } : undefined;

    return { isDense, seriesAt, all, line, linePoints, linePaths, endValues, currentAt, format, size, horizontal, data, series, segments, scale, valueAtAxis, band, xLabelOf, valueTicks, rowTicks, names, bars, grid, marks, zero: axisAt(0), W, H, n };
  });

  const { active, series: aimed, span, on } = createActive(() => rows().length, {
    aim: (x, y) => {
      const v = view();
      if (!v.band) return null;
      const row = Math.min(v.n - 1, Math.max(0, Math.floor((v.horizontal ? y : x) / v.band)));
      return { row, series: v.seriesAt(row, x, y) };
    },
    onPick: pick,
    onZoom: () =>
      props.onZoom &&
      ((a, b) => {
        const from = rows()[a];
        const to = rows()[b];
        if (from && to) props.onZoom?.(from, to);
      }),
  });

  const tip = createMemo(() => {
    const v = view();
    const at = active();
    const row = at === null ? undefined : v.data[at];
    if (at === null || !row) return null;
    const chosen = span();
    if (chosen) return { title: chosen.map((i, end) => v.xLabelOf(v.data[i] as R, i, end === 1)).join(" – "), rows: [], at: (at + 0.5) / v.n, down: undefined };
    const isPartial = props.partial && at === v.n - 1;
    // Which one a press would choose is said where there is a choice.
    const isAimed = (key: string) => Boolean(props.onSelect) && v.all.length > 1 && key === aimed();
    const bars: TipRow[] = [...v.series].reverse().map((s) => ({ name: s.name, logo: s.logo, value: exact(valueAt(row, s.key), v.format), tone: s.tone, shade: s.shade, field: true, isAimed: isAimed(s.key) }));
    const total = v.series.reduce((sum, s) => sum + (valueAt(row, s.key) ?? 0), 0);
    const line = v.line;
    const lineRow: TipRow[] = line ? [{ name: line.name, logo: line.logo, value: exact(valueAt(row, line.key), line.format ?? v.format), tone: line.tone, shade: line.shade, isAimed: isAimed(line.key) }] : [];
    const totalRow: TipRow[] = v.series.length > 1 ? [{ name: say("Total"), value: exact(total, v.format), total: true }] : [];
    const tipRows = [...bars, ...totalRow, ...lineRow];
    const title = isPartial ? say("{date}, so far", { date: v.xLabelOf(row, at) }) : v.xLabelOf(row, at);
    const middle = (at + 0.5) / v.n;
    return v.horizontal ? { title, logo: logoOf(row), rows: tipRows, at: v.valueAtAxis(v.segments[at]?.up ?? 0), down: middle } : { title, rows: tipRows, at: middle, down: undefined };
  });

  const band = createMemo(() => {
    const v = view();
    const at = active();
    if (at === null) return null;
    const [from, to] = span() ?? [at, at];
    return v.horizontal ? { x: 0, y: at * v.band, width: v.W, height: v.band } : { x: from * v.band, y: 0, width: Math.max(1, (to - from + 1) * v.band), height: v.H };
  });

  return (
    <ChartFrame
      kind="bar"
      label={props.label}
      size={view().size}
      horizontal={view().horizontal ? { rows: Math.max(1, view().n) } : undefined}
      values={view().horizontal ? view().rowTicks : view().valueTicks}
      xLabels={props.values ? [] : view().horizontal ? view().valueTicks : clearLabels(view().rowTicks, view().W)}
      names={view().names}
      onName={props.onHiddenChange && ((key) => props.onHiddenChange?.(hiddenAfter(view().all, props.hidden ?? NO_HIDDEN, key)))}
      endValues={view().endValues}
      onValue={view().horizontal && props.onSelect ? (i) => pick(i) : undefined}
      plotRef={(el) => {
        element = el;
        plot.ref(el);
      }}
      selectable={Boolean(props.onSelect ?? props.href)}
      empty={props.data !== undefined && view().n === 0}
      loading={props.data === undefined}
      held={props.loading}
      tip={<Show when={tip()}>{(t) => <ChartTip title={t().title} logo={t().logo} rows={t().rows} at={t().at} down={t().down} />}</Show>}
      table={<ChartTable label={props.label} rows={rows()} xLabel={view().xLabelOf} series={tableSeries(view().all, props.label)} format={view().format} />}
      on={on}
      zooms={Boolean(props.onZoom)}
    >
      <Show when={view().W && view().H}>
        <svg class="interspan-chart-svg" data-dense={view().isDense ? "" : undefined} width={view().W} height={view().H} viewBox={`0 0 ${view().W} ${view().H}`} aria-hidden="true">
          <Index each={view().grid}>
            {(g) => (
              <line
                class="interspan-chart-grid"
                data-zero={g().t === 0 ? "" : undefined}
                x1={view().horizontal ? g().at : 0}
                x2={view().horizontal ? g().at : view().W}
                y1={view().horizontal ? 0 : g().at}
                y2={view().horizontal ? view().H : g().at}
              />
            )}
          </Index>
          <Show when={view().currentAt >= 0 && view().currentAt !== active()}>
            <rect class="interspan-chart-band" x={0} y={view().currentAt * view().band} width={view().W} height={view().band} />
          </Show>
          <Show when={band()}>{(b) => <rect class="interspan-chart-band" x={b().x} y={b().y} width={b().width} height={b().height} />}</Show>
          <Index each={view().bars}>
            {(bar) => (
              <g data-partial={bar().partial ? "" : undefined}>
                <Index each={bar().parts}>
                  {(p) => <rect class="interspan-chart-bar" data-tone={p().s.tone} data-shade={p().s.shade} data-field="" x={p().x} y={p().y} width={p().width} height={p().height} />}
                </Index>
              </g>
            )}
          </Index>
          <Show when={view().scale.lo < 0}>
            <line
              class="interspan-chart-zero"
              x1={view().horizontal ? view().zero : 0}
              x2={view().horizontal ? view().zero : view().W}
              y1={view().horizontal ? 0 : view().zero}
              y2={view().horizontal ? view().H : view().zero}
            />
          </Show>
          <Show when={view().linePaths}>
            {(paths) => (
              <>
                <path class="interspan-chart-line" data-tone={view().line?.tone} data-shade={view().line?.shade} d={paths().settled} />
                <Show when={paths().partial}>{(d) => <path class="interspan-chart-line" data-tone={view().line?.tone} data-shade={view().line?.shade} data-partial="" d={d()} />}</Show>
                <Show when={paths().lone}>{(d) => <path class="interspan-chart-line" data-tone={view().line?.tone} data-shade={view().line?.shade} data-lone="" d={d()} />}</Show>
                <Show when={view().linePoints[active() ?? -1]}>{(p) => <circle class="interspan-chart-dot" data-tone={view().line?.tone} data-shade={view().line?.shade} cx={p().x} cy={p().y} r={3} />}</Show>
              </>
            )}
          </Show>
          <Index each={view().marks}>
            {(mark) => (
              <line
                class="interspan-chart-mark"
                data-tone={mark().m.tone}
                x1={view().horizontal ? mark().at : 0}
                x2={view().horizontal ? mark().at : view().W}
                y1={view().horizontal ? 0 : mark().at}
                y2={view().horizontal ? view().H : mark().at}
              />
            )}
          </Index>
        </svg>
      </Show>
    </ChartFrame>
  );
}
