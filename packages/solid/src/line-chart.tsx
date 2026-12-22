import { createMemo, createSignal, Index, onMount, Show } from "solid-js";
import {
  ChartFrame,
  clearLabels,
  ChartTable,
  ChartTip,
  createActive,
  createPlotSize,
  exact,
  fit,
  hiddenAfter,
  longTime,
  NAME_TARGET,
  niceStep,
  seriesOf,
  shortTime,
  spreadNames,
  stepOf,
  tickFormatter,
  timeTicks,
  valueAt,
  valueScale,
  xKindOf,
  xNumber,
  type ChartName,
  type ChartProps,
  type Tick,
  type TipRow,
} from "./chart";

/**
 * Values over time, or along any ordered axis: one line per series. Two or more series are named at the end of their lines,
 * so there is no legend. A series' `previous` draws the same measure a period earlier, dashed.
 */
export function LineChart<R extends object>(props: ChartProps<R>) {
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

const pathOf = (points: (readonly [number, number] | null)[]) => {
  let d = "";
  let open = false;
  for (const p of points) {
    if (!p) {
      open = false;
      continue;
    }
    d += `${open ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    open = true;
  }
  return d;
};

function Lines<R extends object>(props: { chart: ChartProps<R>; stacked: boolean }) {
  const plot = createPlot();
  const rows = () => props.chart.data ?? [];
  const pick = (i: number) => {
    const row = rows()[i];
    if (row && props.chart.onSelect) props.chart.onSelect(row);
  };
  const { active, setActive, onKeyDown } = createActive(() => rows().length, pick);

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
    const kind = xKindOf(data, chart.x);
    const xs = data.map((r, i) => xNumber(r, chart.x, kind, i));
    const step = kind === "time" ? stepOf(xs) : 1;
    const { width: W, height: H } = plot.box();

    // Stacked: each series' bottom and top at every row. Missing values count as nothing.
    const tops = data.map((r) => {
      let sum = 0;
      return series.map((s) => (sum += Math.max(0, valueAt(r, s.key) ?? 0)));
    });
    const values = stacked
      ? tops.flat()
      : data.flatMap((r) => series.flatMap((s) => [valueAt(r, s.key), s.previous ? valueAt(r, s.previous) : null])).filter((v): v is number => v !== null);
    for (const m of chart.marks ?? []) values.push(m.value);
    const scale = valueScale(values, size === "small" ? 3 : 4, format);
    const fmt = tickFormatter(scale, format);
    const yAt = (v: number) => (v - scale.lo) / (scale.hi - scale.lo);
    const lo = xs[0] ?? 0;
    const hi = xs.at(-1) ?? 0;
    const xAt = (x: number) => (hi === lo ? 0.5 : (x - lo) / (hi - lo));
    const px = (x: number) => xAt(x) * W;
    const py = (v: number) => (1 - yAt(v)) * H;

    const xLabelOf = (row: R, i: number) => {
      const v = (row as Record<string, unknown>)[chart.x];
      if (kind === "time") return longTime(xs[i] ?? 0, step);
      return String(v);
    };
    const xLabels: Tick[] = (() => {
      if (!W || data.length === 0) return [];
      if (kind === "time") {
        // Never finer than the rows: a day counted once is named once.
        const { ticks, interval } = timeTicks(lo, hi, Math.min(fit(W, 6), Math.max(1, Math.round((hi - lo) / step))));
        const spansYears = new Date(lo).getFullYear() !== new Date(hi).getFullYear();
        return ticks.map((t) => ({ at: xAt(t), label: shortTime(t, Math.max(interval, step), spansYears) }));
      }
      if (kind === "number") {
        const s = niceStep(hi - lo, fit(W, 5));
        const out: Tick[] = [];
        for (let v = Math.ceil(lo / s) * s; v <= hi; v += s) out.push({ at: xAt(v), label: exact(v, "count") });
        return out;
      }
      const longest = Math.max(...data.map((r, i) => xLabelOf(r, i).length));
      const every = Math.ceil(data.length / fit(W, longest));
      return data.flatMap((r, i) => (i % every === 0 ? [{ at: xAt(i), label: xLabelOf(r, i) }] : []));
    })();

    const n = data.length;
    const settled = chart.partial && n > 1 ? n - 1 : n;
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
            list.push({ key: s.key, label: s.name, at: yAt((below + (last[k] ?? 0)) / 2), tone: s.tone, shade: s.shade });
          } else {
            const lastRow = [...data].reverse().find((r) => valueAt(r, s.key) !== null);
            if (lastRow) list.push({ key: s.key, label: s.name, at: yAt(valueAt(lastRow, s.key) ?? 0), tone: s.tone, shade: s.shade });
          }
        });
      }
      // A dashed line is named where it ends, as every line is, so its meaning never needs a legend.
      if (!stacked && n)
        for (const s of series) {
          const previous = s.previous;
          if (!previous) continue;
          const lastRow = [...data].reverse().find((r) => valueAt(r, previous) !== null);
          if (lastRow) list.push({ label: s.name ? `${s.name}, previous` : "Previous", at: yAt(valueAt(lastRow, previous) ?? 0), shade: s.shade });
        }
      // A hidden series waits at the foot of the names, to be shown again.
      if (chart.onHiddenChange) for (const s of all) if (hidden.includes(s.key)) list.push({ key: s.key, label: s.name, at: 0, isHidden: true });
      for (const m of chart.marks ?? []) list.push({ label: m.label, at: yAt(m.value), tone: m.tone, mark: true });
      return spreadNames(list, H, chart.onHiddenChange ? Math.max(NAME_TARGET, plot.line()) : plot.line() * 0.8);
    })();

    const areas = stacked
      ? series.map((s, k) => {
          const upper = data.map((_, i) => [px(xs[i] ?? 0), py(tops[i]?.[k] ?? 0)] as const);
          const lower = data.map((_, i) => [px(xs[i] ?? 0), py(k ? (tops[i]?.[k - 1] ?? 0) : 0)] as const).reverse();
          return { s, d: `${pathOf(upper)}${lower.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("")}Z` };
        })
      : [];
    const previous = stacked ? [] : series.flatMap((s) => (s.previous ? [{ s, d: pathOf(pointsOf(s.previous, 0, n)) }] : []));
    const lines = stacked
      ? []
      : series.map((s) => ({ s, d: pathOf(pointsOf(s.key, 0, settled)), partial: settled < n ? pathOf(pointsOf(s.key, settled - 1, n)) : null }));

    return { format, size, data, all, series, xs, tops, scale, fmt, yAt, xAt, px, py, xLabelOf, xLabels, names, areas, previous, lines, W, H, lo, hi, n };
  });

  const onPointerMove = (e: PointerEvent & { currentTarget: HTMLDivElement }) => {
    const v = view();
    if (!v.n || !v.W) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const at = v.lo + ((e.clientX - rect.left) / v.W) * (v.hi - v.lo);
    let best = 0;
    for (let i = 1; i < v.n; i++) if (Math.abs((v.xs[i] ?? 0) - at) < Math.abs((v.xs[best] ?? 0) - at)) best = i;
    setActive(best);
  };

  const tip = createMemo(() => {
    const v = view();
    const at = active();
    const row = at === null ? undefined : v.data[at];
    if (at === null || !row) return null;
    const isPartial = props.chart.partial && at === v.n - 1;
    const title = `${v.xLabelOf(row, at)}${isPartial ? ", so far" : ""}`;
    const x = v.xAt(v.xs[at] ?? 0);
    if (props.stacked) {
      const parts: TipRow[] = [...v.series].reverse().map((s) => ({ name: s.name, value: exact(valueAt(row, s.key), v.format), tone: s.tone, shade: s.shade, field: true }));
      const total = v.series.reduce((sum, s) => sum + (valueAt(row, s.key) ?? 0), 0);
      return { title, at: x, rows: v.series.length > 1 ? [...parts, { name: "Total", value: exact(total, v.format), total: true }] : parts };
    }
    const ordered = v.series.length > 1 ? [...v.series].sort((a, b) => (valueAt(row, b.key) ?? -Infinity) - (valueAt(row, a.key) ?? -Infinity)) : v.series;
    const tipRows: TipRow[] = ordered.flatMap((s) => [
      { name: s.name, value: exact(valueAt(row, s.key), v.format), tone: s.tone, shade: s.shade },
      ...(s.previous ? [{ name: s.name ? `${s.name}, previous` : "Previous", value: exact(valueAt(row, s.previous), v.format), shade: s.shade, dashed: true }] : []),
    ]);
    return { title, at: x, rows: tipRows };
  });

  const cursor = createMemo(() => {
    const v = view();
    const at = active();
    const row = at === null ? undefined : v.data[at];
    if (at === null || !row) return null;
    const x = v.px(v.xs[at] ?? 0);
    const dots = v.series.flatMap((s, k) => {
      const value = props.stacked ? (v.tops[at]?.[k] ?? null) : valueAt(row, s.key);
      return value === null ? [] : [{ s, cy: v.py(value) }];
    });
    return { x, dots };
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
      table={<ChartTable label={props.chart.label} rows={rows()} xLabel={view().xLabelOf} series={view().all} format={view().format} />}
      onKeyDown={onKeyDown}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
      onClick={() => {
        const at = active();
        if (at !== null) pick(at);
      }}
    >
      <Show when={view().W && view().H}>
        <svg class="interspan-chart-svg" width={view().W} height={view().H} viewBox={`0 0 ${view().W} ${view().H}`} aria-hidden="true">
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
          <Index each={view().previous}>{(p) => <path class="interspan-chart-line" data-previous="" data-shade={p().s.shade} d={p().d} />}</Index>
          <Index each={view().lines}>
            {(l) => (
              <g>
                <path class="interspan-chart-line" data-tone={l().s.tone} data-shade={l().s.shade} d={l().d} />
                <Show when={l().partial}>{(d) => <path class="interspan-chart-line" data-tone={l().s.tone} data-shade={l().s.shade} data-partial="" d={d()} />}</Show>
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
                <Index each={c().dots}>{(dot) => <circle class="interspan-chart-dot" data-tone={dot().s.tone} data-shade={dot().s.shade} cx={c().x} cy={dot().cy} r={3} />}</Index>
              </g>
            )}
          </Show>
        </svg>
      </Show>
    </ChartFrame>
  );
}
