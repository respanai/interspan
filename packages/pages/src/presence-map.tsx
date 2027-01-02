"use client";
import { useMemo } from "react";
import { ChartFrame, ChartTable, ChartTip, clockOf, seriesOf, tableSeries, useActive, usePlotSize } from "./chart";
import { presenceDay, presenceDays, presenceGrid, presenceParts, presencePieces, presenceRoom, presenceRows, presenceTip, presenceWeeks, type PresenceMapProps } from "./presence-lines";
import { useTimeZone } from "./time-zone";

/**
 * When someone was active or away, to the minute: a line for each day from midnight to midnight, the weeks apart. The colors
 * are those of the dot on an Avatar, see-through as a tag's, so hours that repeat read as one band. Nothing is written on it:
 * a stretch says its times under the pointer, at a tap or with the arrow keys.
 */
export function PresenceMap(props: PresenceMapProps) {
  const { data, first, last, label } = props;
  const around = useTimeZone();
  const zone = props.timeZone ?? around;
  const clock = clockOf(props.timeZone, around);
  const [plotRef, { width, height }] = usePlotSize();
  const days = useMemo(() => presenceDays(first, last), [first, last]);
  const pieces = useMemo(() => presencePieces(data ?? [], days, clock), [data, days, clock]);
  const rows = useMemo(() => presenceRows(data ?? [], days, clock), [data, days, clock]);
  const grid = useMemo(() => presenceGrid(pieces, days, width, height), [pieces, days, width, height]);
  const { active, on } = useActive(pieces.length, {
    aim: (x, y) => {
      const row = grid.pieceAt(x, y);
      return row === null ? null : { row };
    },
    move: grid.move,
    taps: true,
    onPick: () => undefined,
  });
  const piece = active === null ? undefined : pieces[active];
  const box = piece && grid.boxOf(piece);

  return (
    <ChartFrame
      kind="presence"
      label={label}
      size="large"
      weeks={presenceWeeks(days)}
      values={presenceRoom()}
      xLabels={[]}
      plotRef={plotRef}
      selectable={false}
      empty={false}
      loading={data === undefined}
      tip={piece && box && width ? <ChartTip title={presenceDay(days[piece.line] ?? first)} rows={presenceTip(piece, zone)} at={(box.x + box.width / 2) / width} down={(box.y + box.height / 2) / height} /> : null}
      table={<ChartTable label={label} rows={rows} xLabel={(row) => presenceDay(row.day)} x={zone ?? ""} series={tableSeries(seriesOf<Record<string, number>>(presenceParts()), label)} format="duration" />}
      on={on}
      zooms={false}
    >
      {width && height ? (
        <svg className="interspan-chart-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <path className="interspan-presence-day" d={grid.lines} />
          {grid.paths.map(({ presence, d }) => (d ? <path key={presence} className="interspan-presence-span" data-presence={presence} d={d} /> : null))}
          {piece && box ? <rect className="interspan-presence-span" data-presence={piece.span.presence} {...box} /> : null}
        </svg>
      ) : null}
    </ChartFrame>
  );
}
