import { createMemo, createSignal, Index, onMount, Show } from "solid-js";
import {
  ChartFrame,
  clearLabels,
  clockOf,
  ChartTable,
  ChartTip,
  createActive,
  createPlotSize,
  exact,
  fit,
  hiddenAfter,
  NAME_TARGET,
  niceStep,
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
  type ChartProps,
  type LineSeries,
  type NumberKey,
  type Series,
  type Tick,
  type TipRow,
} from "./chart";
import { highest, lonePoints, pathOf } from "./chart-format";
import { forecastLine, forecastRange, forecastTip, lastKnown, type RangePoint } from "./chart-forecast";
import { say } from "./words";
import { useTimeZone } from "./time-zone";

/**
 * Values over time, or along any ordered axis: one line per series. Two or more series are named at the end of their lines,
 * so there is no legend. A series' `previous` draws the same measure a period earlier, dashed; its `forecast`
 * what is expected next, dashed in its own color, and its `range` a band from the least to the most.
 */
export function LineChart<R extends object>(props: ChartProps<R, LineSeries<R>>) {
  return <Lines chart={props} stacked={false} />;
}

/** Parts of a whole over time: the series stacked, the top edge their total. Each part is named at the end of its band. */
export function AreaChart<R extends object>(props: ChartProps<R>) {
  return <Lines chart={props} stacked />;
}

/** The plot's size and the line height of the chart's labels, measured once fonts are in, so names keep a line apart. */
export function createPlot() {
  const [measure, box] = createPlotSize();
  const [line, setLine] = createSignal(0);
  let plot: HTMLDivElement | undefined;
  onMount(() => {
    if (plot) setLine(parseFloat(getComputedStyle(plot).lineHeight) || 0);
  });
  const ref = (el: HTMLDivElement) => {
    plot = el;
    measure(el);
  };
  return { ref, box, line };
}


function Lines<R extends object>(props: { chart: ChartProps<R, LineSeries<R>>; stacked: boolean }) {
  const plot = createPlot();
  const around = useTimeZone();
  const rows = () => props.chart.data ?? [];

  // Everything drawn follows from the rows, the options and the plot's size: worked out once per change.
  const view = createMemo(() => {
    const chart = props.chart;
    const stacked = props.stacked;
    const format = chart.format ?? "count";
    const size = chart.size ?? "large";
    const data = rows();
    const all = seriesOf(chart.y);
    const hidden = chart.hidden ?? [];
    const series = all.filter((s) => !hidden.includes(s.key));
    const clock = clockOf(chart.timeZone, around());
    const kind = xKindOf(data, chart.x);
    const xs = data.map((r, i) => xNumber(r, chart.x, kind, i, clock));
    const step = kind === "time" ? stepOf(xs) : 1;
    const { width: W, height: H } = plot.box();

    // Stacked: each series' bottom and top at every row. Missing values count as nothing.
    const tops = data.map((r) => {
      let sum = 0;
      return series.map((s) => (sum += Math.max(0, valueAt(r, s.key) ?? 0)));
    });
    const values = stacked
      ? tops.flat()
      : data.flatMap((r) => series.flatMap((s) => [s.key, s.previous, s.forecast, ...(s.range ?? [])].map((key) => (key ? valueAt(r, key) : null)))).filter((v): v is number => v !== null);
    for (const m of chart.marks ?? []) values.push(m.value);
    const scale = valueScale(values, size === "small" ? 3 : 4, format);
    const fmt = tickFormatter(scale, format);
    const yAt = (v: number) => (v - scale.lo) / (scale.hi - scale.lo);
    const lo = xs[0] ?? 0;
    const hi = xs.at(-1) ?? 0;
    const xAt = (x: number) => (hi === lo ? 0.5 : (x - lo) / (hi - lo));
    const px = (x: number) => xAt(x) * W;
    const py = (v: number) => (1 - yAt(v)) * H;

    /** What a row is called. Its zone is left off where the words beside it say it. */
    const xLabelOf = (row: R, i: number, isZoned = true) => {
      const v = (row as Record<string, unknown>)[chart.x];
      if (kind === "time") return clock[isZoned ? "zonedTime" : "longTime"](xs[i] ?? 0, step);
      return String(v);
    };
    const xLabels: Tick[] = (() => {
      if (!W || data.length === 0) return [];
      if (kind === "time") {
        // Never finer than the rows: a day counted once is named once.
        const { ticks, interval } = clock.timeTicks(lo, hi, Math.min(fit(W, 6), Math.max(1, Math.round((hi - lo) / step))));
        const spansYears = clock.yearOf(lo) !== clock.yearOf(hi);
        return ticks.map((t) => ({ at: xAt(t), label: clock.shortTime(t, Math.max(interval, step), spansYears) }));
      }
      if (kind === "number") {
        const s = niceStep(hi - lo, fit(W, 5));
        const out: Tick[] = [];
        for (let v = Math.ceil(lo / s) * s; v <= hi; v += s) out.push({ at: xAt(v), label: exact(v, "count") });
        return out;
      }
      const longest = highest(data.map((r, i) => xLabelOf(r, i).length));
      const every = Math.ceil(data.length / fit(W, longest));
      return data.flatMap((r, i) => (i % every === 0 ? [{ at: xAt(i), label: xLabelOf(r, i) }] : []));
    })();

    const n = data.length;
    // What is expected of each series: its dashed line, and the band it may fall in.
    const columnOf = (key: string | undefined) => data.map((r) => (key ? valueAt(r, key) : null));
    const outlooks = stacked
      ? []
      : series.flatMap((s) => {
          if (!s.forecast && !s.range) return [];
          const actual = columnOf(s.key);
          return [{ s, line: forecastLine(actual, columnOf(s.forecast)), bands: s.range ? forecastRange(actual, columnOf(s.range[0]), columnOf(s.range[1])) : [] }];
        });
    // The period still running is the last one, or the last before what is only expected.
    const last = outlooks.some(({ s }) => s.forecast) ? Math.max(...series.map((s) => lastKnown(columnOf(s.key)))) : n - 1;
    const running = chart.partial ? last : -1;
    const settled = running > 0 ? running : n;
    const pointsOf = (key: string, from: number, to: number) =>
      data.slice(from, to).map((r, j) => {
        const v = valueAt(r, key);
        return v === null ? null : ([px(xs[from + j] ?? 0), py(v)] as const);
      });

    const names = (() => {
      const list: ChartName[] = [];
      if (all.length > 1 && n) {
        series.forEach((s, k) => {
          if (stacked) {
            const last = tops[n - 1] ?? [];
            const below = k ? (last[k - 1] ?? 0) : 0;
            list.push({ key: s.key, label: s.name, logo: s.logo, at: yAt((below + (last[k] ?? 0)) / 2), tone: s.tone, shade: s.shade });
          } else {
            // A line that goes on as its forecast is named where that ends.
            const end = outlooks.find((o) => o.s === s)?.line.findLast((p) => p !== null)?.value ?? columnOf(s.key).findLast((v) => v !== null);
            if (end !== undefined && end !== null) list.push({ key: s.key, label: s.name, logo: s.logo, at: yAt(end), tone: s.tone, shade: s.shade });
          }
        });
      }
      // A dashed line is named where it ends, as every line is, so its meaning never needs a legend.
      if (!stacked && n)
        for (const s of series) {
          const expected = all.length === 1 ? outlooks[0]?.line.findLast((p) => p !== null) : undefined;
          if (expected) list.push({ label: say("Forecast"), at: yAt(expected.value), shade: s.shade });
          const previous = s.previous;
          if (!previous) continue;
          const lastRow = [...data].reverse().find((r) => valueAt(r, previous) !== null);
          if (lastRow) list.push({ label: s.name ? say("{name}, previous", { name: s.name }) : say("Previous"), at: yAt(valueAt(lastRow, previous) ?? 0), shade: s.shade });
        }
      // A hidden series waits at the foot of the names, to be shown again.
      if (chart.onHiddenChange) for (const s of all) if (hidden.includes(s.key)) list.push({ key: s.key, label: s.name, logo: s.logo, at: 0, isHidden: true });
      for (const m of chart.marks ?? []) list.push({ label: m.label, at: yAt(m.value), tone: m.tone, mark: true });
      return spreadNames(list, H, chart.onHiddenChange ? Math.max(NAME_TARGET, plot.line()) : plot.line() * 0.8);
    })();

    const areas = stacked
      ? series.map((s, k) => {
          const upper = data.map((_, i) => [px(xs[i] ?? 0), py(tops[i]?.[k] ?? 0)] as const);
          const lower = data.map((_, i) => [px(xs[i] ?? 0), py(k ? (tops[i]?.[k - 1] ?? 0) : 0)] as const).reverse();
          return { s, d: `${pathOf(upper)}${lower.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("")}Z`, lone: n === 1 ? lonePoints(upper) : "" };
        })
      : [];
    const previous = stacked ? [] : series.flatMap((s) => (s.previous ? [{ s, d: pathOf(pointsOf(s.previous, 0, n)), lone: lonePoints(pointsOf(s.previous, 0, n)) }] : []));
    const lines = stacked
      ? []
      : series.map((s) => ({ s, d: pathOf(pointsOf(s.key, 0, settled)), partial: settled < n ? pathOf(pointsOf(s.key, settled - 1, n)) : null, lone: lonePoints(pointsOf(s.key, 0, n)) }));

    const bandOf = (run: RangePoint[]) => {
      const edge = (end: "low" | "high") => run.map((p) => [px(xs[p.row] ?? 0), py(p[end])] as const);
      return `${pathOf(edge("high"))}${edge("low").reverse().map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("")}Z`;
    };
    const ranges = outlooks.flatMap(({ s, bands }) => bands.map((run) => ({ s, d: bandOf(run) })));
    const forecasts = outlooks.map(({ s, line }) => ({ s, d: pathOf(line.map((p) => p && ([px(xs[p.row] ?? 0), py(p.value)] as const))) }));
    // Where each series is drawn at a row: its value, or what is expected of it.
    const drawnAt = (row: R, i: number) =>
      series.flatMap((s, k) => {
        const v = stacked ? (tops[i]?.[k] ?? null) : (valueAt(row, s.key) ?? (s.forecast ? valueAt(row, s.forecast) : null));
        return v === null ? [] : [{ s, y: py(v) }];
      });

    return { ranges, forecasts, drawnAt, running, format, size, data, all, series, xs, scale, fmt, yAt, xAt, px, py, xLabelOf, xLabels, names, areas, previous, lines, W, H, lo, hi, n };
  });

  // The row nearest along, and there the line nearest, or the part the pointer is in.
  const aim = (x: number, y: number) => {
    const v = view();
    if (!v.W) return null;
    const at = v.lo + (x / v.W) * (v.hi - v.lo);
    let best = 0;
    for (let i = 1; i < v.n; i++) if (Math.abs((v.xs[i] ?? 0) - at) < Math.abs((v.xs[best] ?? 0) - at)) best = i;
    const row = v.data[best];
    const drawn = row ? v.drawnAt(row, best) : [];
    const aimed = props.stacked ? drawn.find((d) => y >= d.y) : [...drawn].sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0];
    return { row: best, series: aimed?.s.key };
  };
  const { active, series: aimed, span, on } = createActive(() => rows().length, {
    aim,
    onPick: (i, key) => {
      const row = rows()[i];
      const all = view().all;
      if (row) props.chart.onSelect?.(row, (all.length === 1 ? all[0]?.key : key) as NumberKey<R> | undefined);
    },
    onZoom: () =>
      props.chart.onZoom &&
      ((a, b) => {
        const from = rows()[a];
        const to = rows()[b];
        if (from && to) props.chart.onZoom?.(from, to);
      }),
  });

  const tip = createMemo(() => {
    const v = view();
    const at = active();
    const row = at === null ? undefined : v.data[at];
    if (at === null || !row) return null;
    const chosen = span();
    if (chosen) return { title: chosen.map((i, end) => v.xLabelOf(v.data[i] as R, i, end === 1)).join(" – "), at: v.xAt(v.xs[at] ?? 0), rows: [] };
    const isPartial = at === v.running;
    // Which one a press would choose is said where there is a choice.
    const isAimed = (key: string) => Boolean(props.chart.onSelect) && v.series.length > 1 && key === aimed();
    const title = isPartial ? say("{date}, so far", { date: v.xLabelOf(row, at) }) : v.xLabelOf(row, at);
    const x = v.xAt(v.xs[at] ?? 0);
    if (props.stacked) {
      const parts: TipRow[] = [...v.series].reverse().map((s) => ({ name: s.name, logo: s.logo, value: exact(valueAt(row, s.key), v.format), tone: s.tone, shade: s.shade, field: true, isAimed: isAimed(s.key) }));
      const total = v.series.reduce((sum, s) => sum + (valueAt(row, s.key) ?? 0), 0);
      return { title, at: x, rows: v.series.length > 1 ? [...parts, { name: say("Total"), value: exact(total, v.format), total: true }] : parts };
    }
    const valueOf = (s: Series) => valueAt(row, s.key) ?? (s.forecast ? valueAt(row, s.forecast) : null);
    const ordered = v.series.length > 1 ? [...v.series].sort((a, b) => (valueOf(b) ?? -Infinity) - (valueOf(a) ?? -Infinity)) : v.series;
    const tipRows: TipRow[] = ordered.flatMap((s) => [
      // A row that is only expected has no value to say.
      ...(valueAt(row, s.key) === null && valueOf(s) !== null ? [] : [{ name: s.name, logo: s.logo, value: exact(valueAt(row, s.key), v.format), tone: s.tone, shade: s.shade, isAimed: isAimed(s.key) }]),
      ...forecastTip(s.name, { forecast: s.forecast ? valueAt(row, s.forecast) : null, low: s.range ? valueAt(row, s.range[0]) : null, high: s.range ? valueAt(row, s.range[1]) : null }, v.format).map((r) => ({
        ...r,
        tone: s.tone,
        shade: s.shade,
        isAimed: r.dashed && valueAt(row, s.key) === null && isAimed(s.key),
      })),
      ...(s.previous ? [{ name: s.name ? say("{name}, previous", { name: s.name }) : say("Previous"), value: exact(valueAt(row, s.previous), v.format), shade: s.shade, dashed: true }] : []),
    ]);
    return { title, at: x, rows: tipRows };
  });

  const band = createMemo(() => {
    const v = view();
    const chosen = span();
    if (!chosen) return null;
    const x = v.px(v.xs[chosen[0]] ?? 0);
    return { x, width: v.px(v.xs[chosen[1]] ?? 0) - x };
  });

  const cursor = createMemo(() => {
    const v = view();
    const at = active();
    const row = at === null ? undefined : v.data[at];
    if (at === null || !row) return null;
    const x = v.px(v.xs[at] ?? 0);
    return { x, dots: v.drawnAt(row, at) };
  });

  return (
    <ChartFrame
      kind="line"
      label={props.chart.label}
      size={view().size}
      values={view().scale.ticks.map((t) => ({ at: view().yAt(t), label: view().fmt(t) }))}
      xLabels={clearLabels(view().xLabels, view().W)}
      names={view().names}
      onName={props.chart.onHiddenChange && ((key) => props.chart.onHiddenChange?.(hiddenAfter(view().all, props.chart.hidden ?? [], key)))}
      plotRef={plot.ref}
      selectable={Boolean(props.chart.onSelect)}
      empty={props.chart.data !== undefined && view().n === 0}
      loading={props.chart.data === undefined}
      held={props.chart.loading}
      tip={<Show when={tip()}>{(t) => <ChartTip title={t().title} at={t().at} rows={t().rows} />}</Show>}
      table={<ChartTable label={props.chart.label} rows={rows()} xLabel={view().xLabelOf} series={tableSeries(view().all, props.chart.label)} format={view().format} />}
      on={on}
      zooms={Boolean(props.chart.onZoom)}
    >
      <Show when={view().W && view().H}>
        <svg class="interspan-chart-svg" width={view().W} height={view().H} viewBox={`0 0 ${view().W} ${view().H}`} aria-hidden="true">
          <Show when={band()}>{(b) => <rect class="interspan-chart-band" x={b().x} y={0} width={b().width} height={view().H} />}</Show>
          <Index each={view().scale.ticks}>
            {(t) => (
              <line
                class="interspan-chart-grid"
                data-zero={t() === 0 ? "" : undefined}
                x1={0}
                x2={view().W}
                y1={Math.round(view().py(t())) + 0.5}
                y2={Math.round(view().py(t())) + 0.5}
              />
            )}
          </Index>
          <Index each={view().areas}>{(a) => <path class="interspan-chart-area" data-tone={a().s.tone} data-shade={a().s.shade} data-field="" d={a().d} />}</Index>
          <Index each={view().areas.filter((a) => a.lone)}>{(a) => <path class="interspan-chart-line" data-tone={a().s.tone} data-shade={a().s.shade} data-lone="" d={a().lone} />}</Index>
          <Index each={view().ranges}>{(r) => <path class="interspan-chart-range" data-tone={r().s.tone} data-shade={r().s.shade} d={r().d} />}</Index>
          <Index each={view().forecasts}>{(f) => <path class="interspan-chart-line" data-tone={f().s.tone} data-shade={f().s.shade} data-forecast="" d={f().d} />}</Index>
          <Index each={view().previous}>{(p) => <path class="interspan-chart-line" data-previous="" data-shade={p().s.shade} d={p().d} />}</Index>
          <Index each={view().previous.filter((p) => p.lone)}>{(p) => <path class="interspan-chart-line" data-previous="" data-lone="" data-shade={p().s.shade} d={p().lone} />}</Index>
          <Index each={view().lines}>
            {(l) => (
              <g>
                <path class="interspan-chart-line" data-tone={l().s.tone} data-shade={l().s.shade} d={l().d} />
                <Show when={l().partial}>{(d) => <path class="interspan-chart-line" data-tone={l().s.tone} data-shade={l().s.shade} data-partial="" d={d()} />}</Show>
                <Show when={l().lone}>{(d) => <path class="interspan-chart-line" data-tone={l().s.tone} data-shade={l().s.shade} data-lone="" d={d()} />}</Show>
              </g>
            )}
          </Index>
          <Index each={props.chart.marks ?? []}>
            {(m) => (
              <line
                class="interspan-chart-mark"
                data-tone={m().tone}
                x1={0}
                x2={view().W}
                y1={Math.round(view().py(m().value)) + 0.5}
                y2={Math.round(view().py(m().value)) + 0.5}
              />
            )}
          </Index>
          <Show when={cursor()}>
            {(c) => (
              <g>
                <line class="interspan-chart-cursor" x1={Math.round(c().x) + 0.5} x2={Math.round(c().x) + 0.5} y1={0} y2={view().H} />
                <Index each={c().dots}>{(dot) => <circle class="interspan-chart-dot" data-tone={dot().s.tone} data-shade={dot().s.shade} cx={c().x} cy={dot().y} r={3} />}</Index>
              </g>
            )}
          </Show>
        </svg>
      </Show>
    </ChartFrame>
  );
}
