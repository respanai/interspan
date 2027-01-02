import { createMemo, createUniqueId, For, Show } from "solid-js";
import { ChartFrame, ChartTable, ChartTip, clockOf, createActive, createPlotSize, seriesOf, tableSeries } from "./chart";
import { fadeName, fadesOf, presenceDay, presenceDays, presenceGrid, presenceParts, presencePieces, presenceRoom, presenceRows, presenceTip, presenceWeeks, type PresenceMapProps } from "./presence-lines";
import { useTimeZone } from "./time-zone";

/**
 * When someone was active, to the minute: a line for each day from midnight to midnight, the weeks apart. The color is that
 * of the dot on an Avatar, see-through as a tag's, so hours that repeat read as one band. Nothing is written on it: a
 * stretch says its times under the pointer, at a tap or with the arrow keys.
 */
export function PresenceMap(props: PresenceMapProps) {
  const id = createUniqueId();
  const around = useTimeZone();
  const zone = () => props.timeZone ?? around();
  const clock = () => clockOf(props.timeZone, around());
  const [plotRef, plot] = createPlotSize();
  const days = createMemo(() => presenceDays(props.first, props.last));
  const pieces = createMemo(() => presencePieces(props.data ?? [], days(), clock()));
  const rows = createMemo(() => presenceRows(props.data ?? [], days(), clock()));
  const grid = createMemo(() => presenceGrid(pieces(), days(), plot().width, plot().height));
  const { active, on } = createActive(() => pieces().length, {
    aim: (x, y) => {
      const row = grid().pieceAt(x, y);
      return row === null ? null : { row };
    },
    move: (key, now) => grid().move(key, now),
    taps: true,
    onPick: () => undefined,
    onZoom: () => undefined,
  });
  const aimed = createMemo(() => {
    const at = active();
    const piece = at === null ? undefined : pieces()[at];
    return piece && plot().width ? { piece, box: grid().boxOf(piece) } : undefined;
  });

  return (
    <ChartFrame
      kind="presence"
      label={props.label}
      size="large"
      weeks={presenceWeeks(days())}
      values={presenceRoom()}
      xLabels={[]}
      plotRef={plotRef}
      selectable={false}
      empty={false}
      loading={props.data === undefined}
      tip={<Show when={aimed()}>{(a) => <ChartTip title={presenceDay(days()[a().piece.line] ?? props.first)} rows={presenceTip(a().piece, zone())} at={(a().box.x + a().box.width / 2) / plot().width} down={(a().box.y + a().box.height / 2) / plot().height} />}</Show>}
      table={<ChartTable label={props.label} rows={rows()} xLabel={(row) => presenceDay(row.day)} series={tableSeries(seriesOf<Record<string, number>>(presenceParts()), props.label)} format="duration" />}
      on={on}
      zooms={false}
    >
      <Show when={plot().width && plot().height}>
        <svg class="interspan-chart-svg" width={plot().width} height={plot().height} viewBox={`0 0 ${plot().width} ${plot().height}`} aria-hidden="true">
          <path class="interspan-presence-day" d={grid().lines} />
          <defs>
            <For each={fadesOf(grid().spans)}>
              {(fade) => (
                <linearGradient id={`${id}-${fadeName(fade)}`} class="interspan-presence-fade">
                  <stop offset="0" stop-opacity={fade.up ? 0 : undefined} />
                  <stop offset={`${fade.up}%`} />
                  <stop offset={`${fade.down}%`} />
                  <stop offset="1" stop-opacity={fade.down < 100 ? 0 : undefined} />
                </linearGradient>
              )}
            </For>
          </defs>
          <For each={grid().spans}>{(span) => <rect class="interspan-presence-span" x={span.x} y={span.y} width={span.width} height={span.height} fill={`url(#${id}-${fadeName(span.fade)})`} />}</For>
          <Show when={aimed()}>{(a) => <rect class="interspan-presence-at" {...a().box} />}</Show>
        </svg>
      </Show>
    </ChartFrame>
  );
}
