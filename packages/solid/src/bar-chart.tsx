import { createMemo, Index, Show } from "solid-js";
import {
  ChartFrame,
  clearEdges,
  ChartTable,
  ChartTip,
  createActive,
  exact,
  fit,
  longTime,
  seriesOf,
  shortTime,
  spreadNames,
  stepOf,
  tickFormatter,
  valueAt,
  valueScale,
  xKindOf,
  xNumber,
  type ChartName,
  type ChartProps,
  type Tick,
  type TipRow,
} from "./chart";
import { createPlot } from "./line-chart";

/**
 * A bar for each row: comparison across names, or counts per period. Two or more series stack, as parts of one whole;
 * values under zero hang below the line. `horizontal` lays long names down the side, one bar to a line.
 */
export function BarChart<R extends object>(props: ChartProps<R> & { horizontal?: boolean }) {
  const plot = createPlot();
  const rows = () => props.data ?? [];
  const pick = (i: number) => {
    const row = rows()[i];
    if (row && props.onSelect) props.onSelect(row);
  };
  const { active, setActive, onKeyDown } = createActive(() => rows().length, pick);

  // Everything drawn follows from the rows, the options and the plot's size: worked out once per change.
  const view = createMemo(() => {
    const format = props.format ?? "count";
    const size = props.size ?? "large";
    const horizontal = Boolean(props.horizontal);
    const data = rows();
    const series = seriesOf(props.y);
    const kind = xKindOf(data, props.x);
    const xs = data.map((r, i) => xNumber(r, props.x, kind, i));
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
    // A quarter of each band is gap, never under a pixel and a half, so bars never touch.
    const thickness = Math.max(1, band - Math.max(1.5, band / 4));
    const bandStart = (i: number) => i * band + (band - thickness) / 2;
    const toPx = (v: number) => valueAtAxis(v) * reach;

    const xLabelOf = (row: R, i: number) => (kind === "time" ? longTime(xs[i] ?? 0, step) : String((row as Record<string, unknown>)[props.x]));
    const valueTicks: Tick[] = scale.ticks.map((t) => ({ at: valueAtAxis(t), label: fmt(t) }));
    const rowTicks: Tick[] = (() => {
      if (!run || !n) return [];
      // Down the side every name has its line; under the plot, as many as fit, on round times where the rows are times.
      if (horizontal) return data.map((r, i) => ({ at: 1 - (i + 0.5) / n, label: xLabelOf(r, i) }));
      if (kind === "time" && n > 1) {
        // Every bar gets its date while they fit, then every other, every third: a steady rhythm counted from the last bar, never a skip.
        const spansYears = new Date(xs[0] ?? 0).getFullYear() !== new Date(xs.at(-1) ?? 0).getFullYear();
        const labelOf = (i: number, every: number) => shortTime(xs[i] ?? 0, step * every, spansYears);
        // A label needs its characters (mono, 8 each at the axis size) and 12 of air before the next. A sparser rhythm can
        // name the month too ("Dec 13" for "13"), so each rhythm is measured with its own labels.
        const shown = (every: number) => data.flatMap((_, i) => ((n - 1 - i) % every === 0 ? [i] : []));
        let every = 1;
        const ticksAt = (every: number): Tick[] => shown(every).map((i) => ({ at: (i + 0.5) / n, label: labelOf(i, every) }));
        // The last label moves in from the plot's end, so a rhythm must leave it that room too.
        const isTight = (every: number) => {
          const ticks = ticksAt(every);
          return (W / n) * every < Math.max(...ticks.map((t) => t.label.length)) * 8 + 12 || clearEdges(ticks, W).length < ticks.length;
        };
        while (every < n && isTight(every)) every++;
        return ticksAt(every);
      }
      const longest = Math.max(...data.map((r, i) => xLabelOf(r, i).length));
      const every = Math.ceil(n / fit(W, longest));
      return data.flatMap((r, i) => (i % every === 0 ? [{ at: (i + 0.5) / n, label: xLabelOf(r, i) }] : []));
    })();

    const names = (() => {
      const list: ChartName[] = [];
      if (!horizontal && series.length > 1 && n) {
        const last = segments[n - 1]?.parts ?? [];
        series.forEach((s, k) => {
          const p = last[k];
          if (p && p.from !== p.to) list.push({ label: s.name, at: valueAtAxis((p.from + p.to) / 2), tone: s.tone, shade: s.shade });
        });
      }
      if (!horizontal) for (const m of props.marks ?? []) list.push({ label: m.label, at: valueAtAxis(m.value), tone: m.tone, mark: true });
      return spreadNames(list, H, plot.line() * 0.8);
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
    const axisAt = (v: number) => Math.round(horizontal ? toPx(v) : H - toPx(v)) + 0.5;
    const grid = scale.ticks.map((t) => ({ t, at: axisAt(t) }));
    const marks = (props.marks ?? []).map((m) => ({ m, at: axisAt(m.value) }));

    return { format, size, horizontal, data, series, segments, scale, valueAtAxis, band, xLabelOf, valueTicks, rowTicks, names, bars, grid, marks, zero: axisAt(0), W, H, n };
  });

  const onPointerMove = (e: PointerEvent & { currentTarget: HTMLDivElement }) => {
    const v = view();
    if (!v.n || !v.band) return;
    const box = e.currentTarget.getBoundingClientRect();
    const along = v.horizontal ? e.clientY - box.top : e.clientX - box.left;
    setActive(Math.min(v.n - 1, Math.max(0, Math.floor(along / v.band))));
  };

  const tip = createMemo(() => {
    const v = view();
    const at = active();
    const row = at === null ? undefined : v.data[at];
    if (at === null || !row) return null;
    const isPartial = props.partial && at === v.n - 1;
    const parts: TipRow[] = [...v.series].reverse().map((s) => ({ name: s.name, value: exact(valueAt(row, s.key), v.format), tone: s.tone, shade: s.shade, field: true }));
    const total = v.series.reduce((sum, s) => sum + (valueAt(row, s.key) ?? 0), 0);
    const tipRows = v.series.length > 1 ? [...parts, { name: "Total", value: exact(total, v.format), total: true }] : parts;
    const title = `${v.xLabelOf(row, at)}${isPartial ? ", so far" : ""}`;
    const middle = (at + 0.5) / v.n;
    return v.horizontal ? { title, rows: tipRows, at: v.valueAtAxis(v.segments[at]?.up ?? 0), down: middle } : { title, rows: tipRows, at: middle, down: undefined };
  });

  const band = createMemo(() => {
    const v = view();
    const at = active();
    if (at === null) return null;
    return v.horizontal ? { x: 0, y: at * v.band, width: v.W, height: v.band } : { x: at * v.band, y: 0, width: v.band, height: v.H };
  });

  return (
    <ChartFrame
      kind="bar"
      label={props.label}
      size={view().size}
      horizontal={view().horizontal ? { rows: Math.max(1, view().n) } : undefined}
      values={view().horizontal ? view().rowTicks : view().valueTicks}
      xLabels={view().horizontal ? view().valueTicks : clearEdges(view().rowTicks, view().W)}
      names={view().names}
      plotRef={plot.ref}
      selectable={Boolean(props.onSelect)}
      empty={props.data !== undefined && view().n === 0}
      loading={props.data === undefined}
      tip={<Show when={tip()}>{(t) => <ChartTip title={t().title} rows={t().rows} at={t().at} down={t().down} />}</Show>}
      table={<ChartTable label={props.label} rows={rows()} xLabel={view().xLabelOf} series={view().series} format={view().format} />}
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
