"use client";
import { useLayoutEffect, useState } from "react";
import {
  ChartFrame,
  clearLabels,
  clockOf,
  ChartTable,
  ChartTip,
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
  useActive,
  useHydrated,
  usePlotSize,
  valueAt,
  valueScale,
  xKindOf,
  xNumber,
  type ChartProps,
  type LineSeries,
  type NumberKey,
  type Series,
  type Tick,
  type ChartName,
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

function Lines<R extends object>(props: ChartProps<R, LineSeries<R>> & { stacked: boolean }) {
  const format = props.format ?? "count";
  const size = props.size ?? "large";
  const rows = props.data ?? [];
  const all = seriesOf(props.y);
  const hidden = props.hidden ?? [];
  const series = all.filter((s) => !hidden.includes(s.key));
  const around = useTimeZone();
  const timeZone = props.timeZone ?? around;
  const clock = clockOf(props.timeZone, around);
  const kind = xKindOf(rows, props.x);
  // A server counts its days in its own zone, so times left to the reader are written once the page is here.
  const isHydrated = useHydrated();
  const isTimed = kind !== "time" || timeZone !== undefined || isHydrated;
  const xs = rows.map((r, i) => xNumber(r, props.x, kind, i, clock));
  const step = kind === "time" ? stepOf(xs) : 1;
  const [plotRef, box] = usePlotSize();
  const line = useLabelLine(plotRef);

  // Stacked: each series' bottom and top at every row. Missing values count as nothing.
  const tops = rows.map((r) => {
    let sum = 0;
    return series.map((s) => (sum += Math.max(0, valueAt(r, s.key) ?? 0)));
  });
  const values = props.stacked
    ? tops.flat()
    : rows.flatMap((r) => series.flatMap((s) => [s.key, s.previous, s.forecast, ...(s.range ?? [])].map((key) => (key ? valueAt(r, key) : null)))).filter((v): v is number => v !== null);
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

  /** What a row is called. Its zone is left off where the words beside it say it. */
  const xLabelOf = (row: R, i: number, isZoned = true) => {
    const v = (row as Record<string, unknown>)[props.x];
    if (kind === "time") return clock[isZoned ? "zonedTime" : "longTime"](xs[i] ?? 0, step);
    return String(v);
  };
  const xLabels: Tick[] = (() => {
    if (!W || rows.length === 0) return [];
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
    const longest = highest(rows.map((r, i) => xLabelOf(r, i).length));
    const every = Math.ceil(rows.length / fit(W, longest));
    return rows.flatMap((r, i) => (i % every === 0 ? [{ at: xAt(i), label: xLabelOf(r, i) }] : []));
  })();

  const n = rows.length;
  // What is expected of each series: its dashed line, and the band it may fall in.
  const columnOf = (key: string | undefined) => rows.map((r) => (key ? valueAt(r, key) : null));
  const outlooks = props.stacked
    ? []
    : series.flatMap((s) => {
        if (!s.forecast && !s.range) return [];
        const actual = columnOf(s.key);
        return [{ s, line: forecastLine(actual, columnOf(s.forecast)), bands: s.range ? forecastRange(actual, columnOf(s.range[0]), columnOf(s.range[1])) : [] }];
      });
  // The period still running is the last one, or the last before what is only expected.
  const last = outlooks.some(({ s }) => s.forecast) ? Math.max(...series.map((s) => lastKnown(columnOf(s.key)))) : n - 1;
  const running = props.partial ? last : -1;
  const settled = running > 0 ? running : n;
  const pointsOf = (key: string, from: number, to: number) =>
    rows.slice(from, to).map((r, j) => {
      const v = valueAt(r, key);
      return v === null ? null : ([px(xs[from + j] ?? 0), py(v)] as const);
    });

  const bandOf = (run: RangePoint[]) => {
    const edge = (end: "low" | "high") => run.map((p) => [px(xs[p.row] ?? 0), py(p[end])] as const);
    return `${pathOf(edge("high"))}${edge("low").reverse().map((p) => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("")}Z`;
  };

  const names = (() => {
    const list: ChartName[] = [];
    if (all.length > 1 && n) {
      series.forEach((s, k) => {
        if (props.stacked) {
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
    if (!props.stacked && n)
      for (const s of series) {
        const expected = all.length === 1 ? outlooks[0]?.line.findLast((p) => p !== null) : undefined;
        if (expected) list.push({ label: say("Forecast"), at: yAt(expected.value), shade: s.shade });
        if (!s.previous) continue;
        const lastRow = [...rows].reverse().find((r) => valueAt(r, s.previous!) !== null);
        if (lastRow) list.push({ label: s.name ? say("{name}, previous", { name: s.name }) : say("Previous"), at: yAt(valueAt(lastRow, s.previous) ?? 0), shade: s.shade });
      }
    // A hidden series waits at the foot of the names, to be shown again.
    if (props.onHiddenChange) for (const s of all) if (hidden.includes(s.key)) list.push({ key: s.key, label: s.name, logo: s.logo, at: 0, isHidden: true });
    for (const m of props.marks ?? []) list.push({ label: m.label, at: yAt(m.value), tone: m.tone, mark: true });
    return spreadNames(list, H, props.onHiddenChange ? Math.max(NAME_TARGET, line) : line * 0.8);
  })();

  // Where each series is drawn at a row: its value, or what is expected of it.
  const drawnAt = (row: R, i: number) =>
    series.flatMap((s, k) => {
      const v = props.stacked ? (tops[i]?.[k] ?? null) : (valueAt(row, s.key) ?? (s.forecast ? valueAt(row, s.forecast) : null));
      return v === null ? [] : [{ s, y: py(v) }];
    });
  // The row nearest along, and there the line nearest, or the part the pointer is in.
  const aim = (x: number, y: number) => {
    if (!W) return null;
    const at = lo + (x / W) * (hi - lo);
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs((xs[i] ?? 0) - at) < Math.abs((xs[best] ?? 0) - at)) best = i;
    const row = rows[best];
    const drawn = row ? drawnAt(row, best) : [];
    const aimed = props.stacked ? drawn.find((d) => y >= d.y) : [...drawn].sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y))[0];
    return { row: best, series: aimed?.s.key };
  };
  const { active, series: aimed, span, on } = useActive(n, {
    aim,
    onPick: (i, key) => {
      const row = rows[i];
      if (row) props.onSelect?.(row, (all.length === 1 ? all[0]?.key : key) as NumberKey<R> | undefined);
    },
    onZoom:
      props.onZoom &&
      ((a, b) => {
        const from = rows[a];
        const to = rows[b];
        if (from && to) props.onZoom?.(from, to);
      }),
  });

  const tip = (() => {
    if (active === null || !rows[active]) return null;
    const row = rows[active];
    if (span) return <ChartTip title={span.map((i, end) => xLabelOf(rows[i] as R, i, end === 1)).join(" – ")} at={xAt(xs[active] ?? 0)} rows={[]} />;
    const isPartial = active === running;
    // Which one a press would choose is said where there is a choice.
    const isAimed = (key: string) => Boolean(props.onSelect) && series.length > 1 && key === aimed;
    const title = isPartial ? say("{date}, so far", { date: xLabelOf(row, active) }) : xLabelOf(row, active);
    if (props.stacked) {
      const parts = [...series].reverse().map((s) => ({ name: s.name, logo: s.logo, value: exact(valueAt(row, s.key), format), tone: s.tone, shade: s.shade, field: true, isAimed: isAimed(s.key) }));
      const total = series.reduce((sum, s) => sum + (valueAt(row, s.key) ?? 0), 0);
      return <ChartTip title={title} at={xAt(xs[active] ?? 0)} rows={series.length > 1 ? [...parts, { name: say("Total"), value: exact(total, format), total: true }] : parts} />;
    }
    const valueOf = (s: Series) => valueAt(row, s.key) ?? (s.forecast ? valueAt(row, s.forecast) : null);
    const ordered = series.length > 1 ? [...series].sort((a, b) => (valueOf(b) ?? -Infinity) - (valueOf(a) ?? -Infinity)) : series;
    const tipRows = ordered.flatMap((s) => [
      // A row that is only expected has no value to say.
      ...(valueAt(row, s.key) === null && valueOf(s) !== null ? [] : [{ name: s.name, logo: s.logo, value: exact(valueAt(row, s.key), format), tone: s.tone, shade: s.shade, isAimed: isAimed(s.key) }]),
      ...forecastTip(s.name, { forecast: s.forecast ? valueAt(row, s.forecast) : null, low: s.range ? valueAt(row, s.range[0]) : null, high: s.range ? valueAt(row, s.range[1]) : null }, format).map((r) => ({
        ...r,
        tone: s.tone,
        shade: s.shade,
        isAimed: r.dashed && valueAt(row, s.key) === null && isAimed(s.key),
      })),
      ...(s.previous ? [{ name: s.name ? say("{name}, previous", { name: s.name }) : say("Previous"), value: exact(valueAt(row, s.previous), format), shade: s.shade, dashed: true }] : []),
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
      table={<ChartTable label={props.label} rows={isTimed ? rows : []} xLabel={xLabelOf} x={`${props.x} ${timeZone ?? ""} ${around ?? ""}`} series={tableSeries(all, props.label)} format={format} />}
      on={on}
      zooms={Boolean(props.onZoom)}
    >
      {W && H ? (
        <svg className="interspan-chart-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {span ? <rect className="interspan-chart-band" x={px(xs[span[0]] ?? 0)} y={0} width={px(xs[span[1]] ?? 0) - px(xs[span[0]] ?? 0)} height={H} /> : null}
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
          {props.stacked && n === 1
            ? series.map((s, k) => <path key={s.key} className="interspan-chart-line" data-tone={s.tone} data-shade={s.shade} data-lone="" d={lonePoints([[px(xs[0] ?? 0), py(tops[0]?.[k] ?? 0)]])} />)
            : null}
          {outlooks.map(({ s, bands }) => bands.map((run) => <path key={`${s.key}-${run[0]?.row}`} className="interspan-chart-range" data-tone={s.tone} data-shade={s.shade} d={bandOf(run)} />))}
          {outlooks.map(({ s, line }) => (
            <path key={s.key} className="interspan-chart-line" data-tone={s.tone} data-shade={s.shade} data-forecast="" d={pathOf(line.map((p) => p && ([px(xs[p.row] ?? 0), py(p.value)] as const)))} />
          ))}
          {props.stacked
            ? null
            : series.map((s) =>
                s.previous ? (
                  <g key={`${s.key}-previous`}>
                    <path className="interspan-chart-line" data-previous="" data-shade={s.shade} d={pathOf(pointsOf(s.previous, 0, n))} />
                    <path className="interspan-chart-line" data-previous="" data-lone="" data-shade={s.shade} d={lonePoints(pointsOf(s.previous, 0, n))} />
                  </g>
                ) : null,
              )}
          {props.stacked
            ? null
            : series.map((s) => (
                <g key={s.key}>
                  <path className="interspan-chart-line" data-tone={s.tone} data-shade={s.shade} d={pathOf(pointsOf(s.key, 0, settled))} />
                  {settled < n ? <path className="interspan-chart-line" data-tone={s.tone} data-shade={s.shade} data-partial="" d={pathOf(pointsOf(s.key, settled - 1, n))} /> : null}
                  <path className="interspan-chart-line" data-tone={s.tone} data-shade={s.shade} data-lone="" d={lonePoints(pointsOf(s.key, 0, n))} />
                </g>
              ))}
          {(props.marks ?? []).map((m, i) => (
            <line key={i} className="interspan-chart-mark" data-tone={m.tone} x1={0} x2={W} y1={Math.round(py(m.value)) + 0.5} y2={Math.round(py(m.value)) + 0.5} />
          ))}
          {active !== null && rows[active] ? (
            <g>
              <line className="interspan-chart-cursor" x1={Math.round(px(xs[active] ?? 0)) + 0.5} x2={Math.round(px(xs[active] ?? 0)) + 0.5} y1={0} y2={H} />
              {drawnAt(rows[active], active).map(({ s, y }) => (
                <circle key={s.key} className="interspan-chart-dot" data-tone={s.tone} data-shade={s.shade} cx={px(xs[active] ?? 0)} cy={y} r={3} />
              ))}
            </g>
          ) : null}
        </svg>
      ) : null}
    </ChartFrame>
  );
}
