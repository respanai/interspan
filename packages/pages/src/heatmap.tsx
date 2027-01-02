"use client";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChartFrame, ChartTable, ChartTip, clockOf, seriesOf, tableSeries, useActive, usePlotSize } from "./chart";
import { heatCells, heatGrid, heatName, heatRows, heatTip, heatTitle, type HeatDay, type HeatHour, type HeatmapProps } from "./heat";
import { useTimeZone } from "./time-zone";
import { say } from "./words";

/**
<<<<<<< HEAD
 * How much happened when, a square for each day of the last year or each hour of the week. From none through teal, blue, purple and
 * pink to bands of three, which only the best twentieth take, or the cells up to `standard`. Where a year has no room, it opens at the latest weeks and
=======
 * How much happened when, a square for each day of the last year or each hour of the week. From none through teal, purple and
 * pink to bands of all three, which only the best twentieth take, or the cells up to `standard`. Where a year has no room, it opens at the latest weeks and
>>>>>>> origin/main
 * scrolls sideways to the rest. A finger's drag only scrolls, and a tap shows a cell's numbers.
 */
export function Heatmap<D extends HeatDay, H extends HeatHour>(props: HeatmapProps<D, H>) {
  const { by, data, parts } = props;
  const format = props.format ?? "count";
  const around = useTimeZone();
  const clock = clockOf(props.timeZone, around);
  const [plotRef, { width, height }] = usePlotSize();
  const cells = useMemo(() => heatCells(by, data ?? [], props.year, props.standard), [by, data, props.year, props.standard]);
  const rows = useMemo(() => heatRows(cells), [cells]);
  const grid = useMemo(() => heatGrid(by, cells, width, height, props.year), [by, cells, width, height, props.year]);
  const scroller = useRef<HTMLDivElement>(null);
  // Where a reader has scrolled to. Another year, or another width, starts from its own rest.
  const view = `${props.year ?? ""} ${grid.rest}`;
  const [scrolled, setScrolled] = useState({ view: "", left: 0 });
  const left = scrolled.view === view ? scrolled.left : grid.rest;
  const isDrawn = Boolean(width && height && cells.length);
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = grid.rest;
  }, [isDrawn, grid.rest, props.year]);
  const { active, on } = useActive(cells.length, {
    aim: (x, y) => {
      const row = grid.cellAt(x + left, y);
      return row === null ? null : { row };
    },
    move: (key, now) => {
      const to = grid.move(key, now);
      if (to !== undefined && scroller.current) scroller.current.scrollLeft = grid.reveal(to, left);
      return to;
    },
    taps: true,
    onPick: (i) => {
      const row = cells[i]?.row;
      if (row) (props.onSelect as ((row: HeatDay | HeatHour) => void) | undefined)?.(row);
    },
  });
  const last = cells.length - 1;
  const nameOf = (i: number) => {
    const cell = cells[i];
    return cell ? heatName(cell, clock, props.timeZone ?? around) : "";
  };
  const at = active;
  const place = at === null ? null : grid.placeOf(at);
  const isRunning = Boolean(props.partial && cells[last]?.isLatest);
  const today = isRunning ? grid.placeOf(last) : null;

  return (
    <ChartFrame
      kind={by}
      label={props.label}
      size="large"
      values={grid.lines}
      xLabels={grid.headsAt(left)}
      plotRef={plotRef}
      selectable={Boolean(props.onSelect)}
      empty={data !== undefined && !cells.length}
      loading={data === undefined}
      held={props.loading}
      tip={
        at !== null && place && width ? (
          <ChartTip
            title={heatTitle(isRunning && at === last ? say("{date}, so far", { date: nameOf(at) }) : nameOf(at), cells[at])}
            rows={heatTip(cells[at], parts, format)}
            at={(place.x - left + grid.size / 2) / width}
            down={(place.y + grid.tall / 2) / height}
          />
        ) : null
      }
      table={<ChartTable label={props.label} rows={rows} xLabel={(cell) => heatTitle(heatName(cell, clock, props.timeZone ?? around), cell)} x={`${by} ${props.timeZone ?? ""} ${around ?? ""}`} series={tableSeries(parts ? seriesOf<Record<string, number>>(parts) : seriesOf<{ value: number }>("value"), props.label)} format={format} />}
      on={on}
      zooms={false}
    >
      {isDrawn ? (
        <div ref={scroller} className="interspan-chart-scroller" onScroll={(e) => setScrolled({ view, left: e.currentTarget.scrollLeft })}>
        <svg className="interspan-chart-svg" width={grid.full} height={height} viewBox={`0 0 ${grid.full} ${height}`} aria-hidden="true">
          {grid.paths.map((path) => (
            <path key={`${path.step}${path.band ?? ""}`} className="interspan-chart-heat" data-step={path.step} data-band={path.band} d={path.d} />
          ))}
          {grid.off ? <path className="interspan-chart-off" d={grid.off} /> : null}
          {today ? <rect className="interspan-chart-today" x={today.x + 0.5} y={today.y + 0.5} width={grid.size - 1} height={grid.tall - 1} /> : null}
          {place ? <rect className="interspan-chart-ring" x={place.x - 1} y={place.y - 1} width={grid.size + 2} height={grid.tall + 2} /> : null}
        </svg>
        </div>
      ) : null}
    </ChartFrame>
  );
}
