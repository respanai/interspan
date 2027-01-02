import { createMemo, For, Show } from "solid-js";
import { ChartFrame, ChartTable, ChartTip, clockOf, createActive, createPlotSize, seriesOf, tableSeries } from "./chart";
import { heatCells, heatGrid, heatName, heatRows, heatTip, heatTitle, type HeatCell, type HeatDay, type HeatHour, type HeatmapProps } from "./heat";
import { useTimeZone } from "./time-zone";
import { say } from "./words";

/**
 * How much happened when, a square for each day of the last year or each hour of the week. From none through teal, purple and
 * pink to bands of all three, which only the best twentieth take. Where a year has no room, the latest weeks show.
 * A finger that drags across it scrolls the page, and a tap shows a cell's numbers.
 */
export function Heatmap<D extends HeatDay, H extends HeatHour>(props: HeatmapProps<D, H>) {
  const format = () => props.format ?? "count";
  const around = useTimeZone();
  const [plotRef, box] = createPlotSize();
  const cells = createMemo(() => heatCells(props.by, props.data ?? [], props.year));
  const rows = createMemo(() => heatRows(cells()));
  const grid = createMemo(() => heatGrid(props.by, cells(), box().width, box().height, props.year));
  const { active, on } = createActive(() => cells().length, {
    aim: (x, y) => {
      const row = grid().cellAt(x, y);
      return row === null ? null : { row };
    },
    move: (key, now) => grid().move(key, now),
    taps: true,
    onPick: (i) => {
      const row = cells()[i]?.row;
      if (row) (props.onSelect as ((row: HeatDay | HeatHour) => void) | undefined)?.(row);
    },
    onZoom: () => undefined,
  });
  const nameOf = (cell: HeatCell) => heatName(cell, clockOf(props.timeZone, around()), props.timeZone ?? around());
  const isRunning = () => Boolean(props.partial && cells().at(-1)?.isLatest);
  const today = () => (isRunning() ? grid().placeOf(cells().length - 1) : undefined);
  const aimed = createMemo(() => {
    const at = active();
    const cell = at === null ? undefined : cells()[at];
    if (at === null || !cell || at < grid().first || !box().width) return undefined;
    const isPartial = isRunning() && at === cells().length - 1;
    return { ...grid().placeOf(at), title: heatTitle(isPartial ? say("{date}, so far", { date: nameOf(cell) }) : nameOf(cell), cell), rows: heatTip(cell, props.parts, format()) };
  });

  return (
    <ChartFrame
      kind={props.by}
      label={props.label}
      size="large"
      values={grid().lines}
      xLabels={grid().heads}
      plotRef={plotRef}
      selectable={Boolean(props.onSelect)}
      empty={props.data !== undefined && !cells().length}
      loading={props.data === undefined}
      held={props.loading}
      tip={<Show when={aimed()}>{(a) => <ChartTip title={a().title} rows={a().rows} at={(a().x + grid().size / 2) / box().width} down={(a().y + grid().tall / 2) / box().height} />}</Show>}
      table={<ChartTable label={props.label} rows={rows()} xLabel={(cell) => heatTitle(nameOf(cell), cell)} series={tableSeries(props.parts ? seriesOf<Record<string, number>>(props.parts) : seriesOf<{ value: number }>("value"), props.label)} format={format()} />}
      on={on}
      zooms={false}
    >
      <Show when={box().width && box().height && cells().length}>
        <svg class="interspan-chart-svg" width={box().width} height={box().height} viewBox={`0 0 ${box().width} ${box().height}`} aria-hidden="true">
          <For each={grid().paths}>{(path) => <path class="interspan-chart-heat" data-step={path.step} data-band={path.band} d={path.d} />}</For>
          <Show when={grid().off}><path class="interspan-chart-off" d={grid().off} /></Show>
          <Show when={today()}>{(t) => <rect class="interspan-chart-today" x={t().x + 0.5} y={t().y + 0.5} width={grid().size - 1} height={grid().tall - 1} />}</Show>
          <Show when={aimed()}>{(a) => <rect class="interspan-chart-ring" x={a().x - 1} y={a().y - 1} width={grid().size + 2} height={grid().tall + 2} />}</Show>
        </svg>
      </Show>
    </ChartFrame>
  );
}
