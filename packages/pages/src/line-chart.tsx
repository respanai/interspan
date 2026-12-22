"use client";
import { useLayoutEffect, useState, type PointerEvent } from "react";
import {
  ChartFrame,
  clearLabels,
  ChartTable,
  ChartTip,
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
  useActive,
  usePlotSize,
  valueAt,
  valueScale,
  xKindOf,
  xNumber,
  type ChartProps,
  type Tick,
  type ChartName,
} from "./chart";

/**
 * Values over time, or along any ordered axis: one line per series. Two or more series are named at the end of their lines,
 * so there is no legend. A series' `previous` draws the same measure a period earlier, dashed.
 */
export function LineChart<R extends object>(props: ChartProps<R>) {
  return <Lines {...props} stacked={false} />;
}

/** Parts of a whole over time: the series stacked, the top edge their total. Each part is named at the end of its band. */
export function AreaChart<R extends object>(props: ChartProps<R>) {
  return <Lines {...props} stacked />;
}

/** The line height of the chart's labels, measured once fonts are in, so names keep a line apart. */
export function useLabelLine(ref: React.RefObject<HTMLDivElement | null>) {
  const [line, setLine] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) setLine(parseFloat(getComputedStyle(el).lineHeight) || 0);
  }, [ref]);
  return line;
}

function Lines<R extends object>(props: ChartProps<R> & { stacked: boolean }) {
  const format = props.format ?? "count";
  const size = props.size ?? "large";
  const rows = props.data ?? [];
  const all = seriesOf(props.y);
  const hidden = props.hidden ?? [];
  const series = all.filter((s) => !hidden.includes(s.key));
  const kind = xKindOf(rows, props.x);
  const xs = rows.map((r, i) => xNumber(r, props.x, kind, i));
  const step = kind === "time" ? stepOf(xs) : 1;
  const [plotRef, box] = usePlotSize();
  const line = useLabelLine(plotRef);
  const pick = (i: number) => {
    const row = rows[i];
    if (row && props.onSelect) props.onSelect(row);
  };
  const { active, setActive, onKeyDown } = useActive(rows.length, pick);

  // Stacked: each series' bottom and top at every row. Missing values count as nothing.
  const tops = rows.map((r) => {
    let sum = 0;
    return series.map((s) => (sum += Math.max(0, valueAt(r, s.key) ?? 0)));
  });
  const values = props.stacked
    ? tops.flat()
    : rows.flatMap((r) => series.flatMap((s) => [valueAt(r, s.key), s.previous ? valueAt(r, s.previous) : null])).filter((v): v is number => v !== null);
  for (const m of props.marks ?? []) values.push(m.value);
  const scale = valueScale(values, size === "small" ? 3 : 4, format);
  const fmt = tickFormatter(scale, format);
  const yAt = (v: number) => (v - scale.lo) / (scale.hi - scale.lo);
  const lo = xs[0] ?? 0;
  const hi = xs.at(-1) ?? 0;
  const xAt = (x: number) => (hi === lo ? 0.5 : (x - lo) / (hi - lo));
  const W = box.width;
  const H = box.height;
  const px = (x: number) => xAt(x) * W;
  const py = (v: number) => (1 - yAt(v)) * H;

  const xLabelOf = (row: R, i: number) => {
    const v = (row as Record<string, unknown>)[props.x];
    if (kind === "time") return longTime(xs[i] ?? 0, step);
    return String(v);
  };
  const xLabels: Tick[] = (() => {
    if (!W || rows.length === 0) return [];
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
    const longest = Math.max(...rows.map((r, i) => xLabelOf(r, i).length));
    const every = Math.ceil(rows.length / fit(W, longest));
    return rows.flatMap((r, i) => (i % every === 0 ? [{ at: xAt(i), label: xLabelOf(r, i) }] : []));
  })();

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
  const n = rows.length;
  const settled = props.partial && n > 1 ? n - 1 : n;
  const pointsOf = (key: string, from: number, to: number) =>
    rows.slice(from, to).map((r, j) => {
      const v = valueAt(r, key);
      return v === null ? null : ([px(xs[from + j] ?? 0), py(v)] as const);
    });

  const names = (() => {
    const list: ChartName[] = [];
    if (all.length > 1 && n) {
      series.forEach((s, k) => {
        if (props.stacked) {
          const last = tops[n - 1] ?? [];
          const below = k ? (last[k - 1] ?? 0) : 0;
          list.push({ key: s.key, label: s.name, at: yAt((below + (last[k] ?? 0)) / 2), tone: s.tone, shade: s.shade });
        } else {
          const lastRow = [...rows].reverse().find((r) => valueAt(r, s.key) !== null);
          if (lastRow) list.push({ key: s.key, label: s.name, at: yAt(valueAt(lastRow, s.key) ?? 0), tone: s.tone, shade: s.shade });
        }
      });
    }
    // A dashed line is named where it ends, as every line is, so its meaning never needs a legend.
    if (!props.stacked && n)
      for (const s of series) {
        if (!s.previous) continue;
        const lastRow = [...rows].reverse().find((r) => valueAt(r, s.previous!) !== null);
        if (lastRow) list.push({ label: s.name ? `${s.name}, previous` : "Previous", at: yAt(valueAt(lastRow, s.previous) ?? 0), shade: s.shade });
      }
    // A hidden series waits at the foot of the names, to be shown again.
    if (props.onHiddenChange) for (const s of all) if (hidden.includes(s.key)) list.push({ key: s.key, label: s.name, at: 0, isHidden: true });
    for (const m of props.marks ?? []) list.push({ label: m.label, at: yAt(m.value), tone: m.tone, mark: true });
    return spreadNames(list, H, props.onHiddenChange ? Math.max(NAME_TARGET, line) : line * 0.8);
  })();

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!n || !W) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const at = lo + ((e.clientX - rect.left) / W) * (hi - lo);
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs((xs[i] ?? 0) - at) < Math.abs((xs[best] ?? 0) - at)) best = i;
    setActive(best);
  };

  const tip = (() => {
    if (active === null || !rows[active]) return null;
    const row = rows[active];
    const isPartial = props.partial && active === n - 1;
    const title = `${xLabelOf(row, active)}${isPartial ? ", so far" : ""}`;
    if (props.stacked) {
      const parts = [...series].reverse().map((s) => ({ name: s.name, value: exact(valueAt(row, s.key), format), tone: s.tone, shade: s.shade, field: true }));
      const total = series.reduce((sum, s) => sum + (valueAt(row, s.key) ?? 0), 0);
      return <ChartTip title={title} at={xAt(xs[active] ?? 0)} rows={series.length > 1 ? [...parts, { name: "Total", value: exact(total, format), total: true }] : parts} />;
    }
    const ordered = series.length > 1 ? [...series].sort((a, b) => (valueAt(row, b.key) ?? -Infinity) - (valueAt(row, a.key) ?? -Infinity)) : series;
    const tipRows = ordered.flatMap((s) => [
      { name: s.name, value: exact(valueAt(row, s.key), format), tone: s.tone, shade: s.shade },
      ...(s.previous ? [{ name: s.name ? `${s.name}, previous` : "Previous", value: exact(valueAt(row, s.previous), format), shade: s.shade, dashed: true }] : []),
    ]);
    return <ChartTip title={title} at={xAt(xs[active] ?? 0)} rows={tipRows} />;
  })();

  return (
    <ChartFrame
      kind="line"
      label={props.label}
      size={size}
      values={scale.ticks.map((t) => ({ at: yAt(t), label: fmt(t) }))}
      xLabels={clearLabels(xLabels, W)}
      names={names}
      onName={props.onHiddenChange && ((key) => props.onHiddenChange?.(hiddenAfter(all, hidden, key)))}
      plotRef={plotRef}
      selectable={Boolean(props.onSelect)}
      empty={props.data !== undefined && n === 0}
      loading={props.data === undefined}
      held={props.loading}
      tip={tip}
      table={<ChartTable label={props.label} rows={rows} xLabel={xLabelOf} series={all} format={format} />}
      onKeyDown={onKeyDown}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
      onClick={() => active !== null && pick(active)}
    >
      {W && H ? (
        <svg className="interspan-chart-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {scale.ticks.map((t) => (
            <line key={t} className="interspan-chart-grid" data-zero={t === 0 ? "" : undefined} x1={0} x2={W} y1={Math.round(py(t)) + 0.5} y2={Math.round(py(t)) + 0.5} />
          ))}
          {props.stacked
            ? series.map((s, k) => {
                const upper = rows.map((_, i) => [px(xs[i] ?? 0), py(tops[i]?.[k] ?? 0)] as const);
                const lower = rows.map((_, i) => [px(xs[i] ?? 0), py(k ? (tops[i]?.[k - 1] ?? 0) : 0)] as const).reverse();
                const d = `${pathOf(upper)}${lower.map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("")}Z`;
                return <path key={s.key} className="interspan-chart-area" data-tone={s.tone} data-shade={s.shade} data-field="" d={d} />;
              })
            : null}
          {props.stacked
            ? null
            : series.map((s) =>
                s.previous ? <path key={`${s.key}-previous`} className="interspan-chart-line" data-previous="" data-shade={s.shade} d={pathOf(pointsOf(s.previous, 0, n))} /> : null,
              )}
          {props.stacked
            ? null
            : series.map((s) => (
                <g key={s.key}>
                  <path className="interspan-chart-line" data-tone={s.tone} data-shade={s.shade} d={pathOf(pointsOf(s.key, 0, settled))} />
                  {settled < n ? <path className="interspan-chart-line" data-tone={s.tone} data-shade={s.shade} data-partial="" d={pathOf(pointsOf(s.key, settled - 1, n))} /> : null}
                </g>
              ))}
          {(props.marks ?? []).map((m) => (
            <line key={m.label} className="interspan-chart-mark" data-tone={m.tone} x1={0} x2={W} y1={Math.round(py(m.value)) + 0.5} y2={Math.round(py(m.value)) + 0.5} />
          ))}
          {active !== null && rows[active] ? (
            <g>
              <line className="interspan-chart-cursor" x1={Math.round(px(xs[active] ?? 0)) + 0.5} x2={Math.round(px(xs[active] ?? 0)) + 0.5} y1={0} y2={H} />
              {series.map((s, k) => {
                const v = props.stacked ? (tops[active]?.[k] ?? null) : valueAt(rows[active] as R, s.key);
                return v === null ? null : <circle key={s.key} className="interspan-chart-dot" data-tone={s.tone} data-shade={s.shade} cx={px(xs[active] ?? 0)} cy={py(v)} r={3} />;
              })}
            </g>
          ) : null}
        </svg>
      ) : null}
    </ChartFrame>
  );
}
