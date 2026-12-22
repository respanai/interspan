"use client";
import type { PointerEvent } from "react";
import {
  ChartFrame,
  clearEdges,
  ChartTable,
  ChartTip,
  exact,
  fit,
  longTime,
  seriesOf,
  shortTime,
  spreadNames,
  stepOf,
  tickFormatter,
  useActive,
  usePlotSize,
  valueAt,
  valueScale,
  xKindOf,
  xNumber,
  type ChartProps,
  type Tick,
  type SeriesPaint,
} from "./chart";
import { useLabelLine } from "./line-chart";

/**
 * A bar for each row: comparison across names, or counts per period. Two or more series stack, as parts of one whole;
 * values under zero hang below the line. `horizontal` lays long names down the side, one bar to a line.
 */
export function BarChart<R extends object>(props: ChartProps<R> & { horizontal?: boolean }) {
  const format = props.format ?? "count";
  const size = props.size ?? "large";
  const horizontal = Boolean(props.horizontal);
  const rows = props.data ?? [];
  const series = seriesOf(props.y);
  const kind = xKindOf(rows, props.x);
  const xs = rows.map((r, i) => xNumber(r, props.x, kind, i));
  const step = kind === "time" ? stepOf(xs) : 1;
  const [plotRef, box] = usePlotSize();
  const line = useLabelLine(plotRef);
  const n = rows.length;
  const pick = (i: number) => {
    const row = rows[i];
    if (row && props.onSelect) props.onSelect(row);
  };
  const { active, setActive, onKeyDown } = useActive(n, pick);

  // Each segment's start and end. Positive values stack up from zero, negative ones down from it.
  const segments = rows.map((r) =>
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
  const count = horizontal ? Math.max(2, Math.min(size === "small" ? 3 : 4, Math.floor(box.width / 80))) : size === "small" ? 3 : 4;
  const scale = valueScale(values, count, format);
  const fmt = tickFormatter(scale, format);
  const valueAtAxis = (v: number) => (v - scale.lo) / (scale.hi - scale.lo);
  const W = box.width;
  const H = box.height;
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
    if (horizontal) return rows.map((r, i) => ({ at: 1 - (i + 0.5) / n, label: xLabelOf(r, i) }));
    if (kind === "time" && n > 1) {
      // Every bar gets its date while they fit, then every other, every third: a steady rhythm counted from the last bar, never a skip.
      const spansYears = new Date(xs[0] ?? 0).getFullYear() !== new Date(xs.at(-1) ?? 0).getFullYear();
      const labelOf = (i: number, every: number) => shortTime(xs[i] ?? 0, step * every, spansYears);
      // A label needs its characters (mono, 8 each at the axis size) and 12 of air before the next. A sparser rhythm can
      // name the month too ("Dec 13" for "13"), so each rhythm is measured with its own labels.
      const shown = (every: number) => rows.flatMap((_, i) => ((n - 1 - i) % every === 0 ? [i] : []));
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
    const longest = Math.max(...rows.map((r, i) => xLabelOf(r, i).length));
    const every = Math.ceil(n / fit(W, longest));
    return rows.flatMap((r, i) => (i % every === 0 ? [{ at: (i + 0.5) / n, label: xLabelOf(r, i) }] : []));
  })();

  const names = (() => {
    const list: { label: string; at: number; tone?: (typeof series)[number]["tone"]; shade?: SeriesPaint; mark?: boolean }[] = [];
    if (!horizontal && series.length > 1 && n) {
      const last = segments[n - 1]?.parts ?? [];
      series.forEach((s, k) => {
        const p = last[k];
        if (p && p.from !== p.to) list.push({ label: s.name, at: valueAtAxis((p.from + p.to) / 2), tone: s.tone, shade: s.shade });
      });
    }
    if (!horizontal) for (const m of props.marks ?? []) list.push({ label: m.label, at: valueAtAxis(m.value), tone: m.tone, mark: true });
    return spreadNames(list, H, line * 0.8);
  })();

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!n || !band) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const along = horizontal ? e.clientY - rect.top : e.clientX - rect.left;
    setActive(Math.min(n - 1, Math.max(0, Math.floor(along / band))));
  };

  const tip = (() => {
    if (active === null || !rows[active]) return null;
    const row = rows[active];
    const isPartial = props.partial && active === n - 1;
    const parts = [...series].reverse().map((s) => ({ name: s.name, value: exact(valueAt(row, s.key), format), tone: s.tone, shade: s.shade, field: true }));
    const total = series.reduce((sum, s) => sum + (valueAt(row, s.key) ?? 0), 0);
    const tipRows = series.length > 1 ? [...parts, { name: "Total", value: exact(total, format), total: true }] : parts;
    const title = `${xLabelOf(row, active)}${isPartial ? ", so far" : ""}`;
    const middle = (active + 0.5) / n;
    return horizontal ? (
      <ChartTip title={title} rows={tipRows} at={valueAtAxis(segments[active]?.up ?? 0)} down={middle} />
    ) : (
      <ChartTip title={title} rows={tipRows} at={middle} />
    );
  })();

  const rect = (i: number, from: number, to: number) => {
    const a = toPx(Math.min(from, to));
    const b = toPx(Math.max(from, to));
    return horizontal
      ? { x: a, y: bandStart(i), width: Math.max(0, b - a), height: thickness }
      : { x: bandStart(i), y: H - b, width: thickness, height: Math.max(0, b - a) };
  };
  const zero = toPx(0);

  return (
    <ChartFrame
      kind="bar"
      label={props.label}
      size={size}
      horizontal={horizontal ? { rows: Math.max(1, n) } : undefined}
      values={horizontal ? rowTicks : valueTicks}
      xLabels={horizontal ? valueTicks : clearEdges(rowTicks, W)}
      names={names}
      plotRef={plotRef}
      selectable={Boolean(props.onSelect)}
      empty={props.data !== undefined && n === 0}
      loading={props.data === undefined}
      tip={tip}
      table={<ChartTable label={props.label} rows={rows} xLabel={xLabelOf} series={series} format={format} />}
      onKeyDown={onKeyDown}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
      onClick={() => active !== null && pick(active)}
    >
      {W && H ? (
        <svg className="interspan-chart-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {scale.ticks.map((t) => {
            const at = Math.round(horizontal ? toPx(t) : H - toPx(t)) + 0.5;
            return horizontal ? (
              <line key={t} className="interspan-chart-grid" data-zero={t === 0 ? "" : undefined} x1={at} x2={at} y1={0} y2={H} />
            ) : (
              <line key={t} className="interspan-chart-grid" data-zero={t === 0 ? "" : undefined} x1={0} x2={W} y1={at} y2={at} />
            );
          })}
          {active !== null ? (
            <rect
              className="interspan-chart-band"
              {...(horizontal ? { x: 0, y: active * band, width: W, height: band } : { x: active * band, y: 0, width: band, height: H })}
            />
          ) : null}
          {rows.map((_, i) => (
            <g key={i} data-partial={props.partial && i === n - 1 ? "" : undefined}>
              {series.map((s, k) => {
                const p = segments[i]?.parts[k];
                return p && p.from !== p.to ? <rect key={s.key} className="interspan-chart-bar" data-tone={s.tone} data-shade={s.shade} data-field="" {...rect(i, p.from, p.to)} /> : null;
              })}
            </g>
          ))}
          {scale.lo < 0 ? (
            horizontal ? (
              <line className="interspan-chart-zero" x1={Math.round(zero) + 0.5} x2={Math.round(zero) + 0.5} y1={0} y2={H} />
            ) : (
              <line className="interspan-chart-zero" x1={0} x2={W} y1={Math.round(H - zero) + 0.5} y2={Math.round(H - zero) + 0.5} />
            )
          ) : null}
          {(props.marks ?? []).map((m) => {
            const at = Math.round(horizontal ? toPx(m.value) : H - toPx(m.value)) + 0.5;
            return horizontal ? (
              <line key={m.label} className="interspan-chart-mark" data-tone={m.tone} x1={at} x2={at} y1={0} y2={H} />
            ) : (
              <line key={m.label} className="interspan-chart-mark" data-tone={m.tone} x1={0} x2={W} y1={at} y2={at} />
            );
          })}
        </svg>
      ) : null}
    </ChartFrame>
  );
}
