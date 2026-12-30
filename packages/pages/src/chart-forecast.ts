// What a chart expects: a dashed line that goes on from the last value known, and the range it may fall in.
// Plain functions, no framework, so every build shares them.

import { exact, type ChartFormat } from "./chart-format";
import { say } from "./words";

type Known = number | null;
export type RangePoint = { row: number; low: number; high: number };

/** The last row a line has a value at, or -1. */
export const lastKnown = (values: readonly Known[]) => values.findLastIndex((v) => v !== null);

/**
 * The forecast as points by row. Where it starts after the last value known, it goes on from that value, so the two read
 * as one line. A row with none parts it.
 */
export function forecastLine(actual: readonly Known[], forecast: readonly Known[]): ({ row: number; value: number } | null)[] {
  const points = forecast.map((value, row) => (value === null ? null : { row, value }));
  const from = joinOf(actual, forecast);
  if (from) points[from.row] = from;
  return points;
}

/** The range as runs of rows that know both its ends. It opens from the last value known, as the forecast does. */
export function forecastRange(actual: readonly Known[], low: readonly Known[], high: readonly Known[]): RangePoint[][] {
  const both = low.map((v, i) => (v === null || (high[i] ?? null) === null ? null : v));
  const from = joinOf(actual, both);
  const runs: RangePoint[][] = [];
  let run: RangePoint[] = [];
  const close = () => {
    if (run.length > 1) runs.push(run);
    run = [];
  };
  both.forEach((v, row) => {
    if (row === from?.row) run.push({ row, low: from.value, high: from.value });
    else if (v === null) close();
    else run.push({ row, low: v, high: high[row] as number });
  });
  close();
  return runs;
}

/** The last value known, when what is expected starts right after it. */
function joinOf(actual: readonly Known[], expected: readonly Known[]) {
  const row = lastKnown(actual);
  const value = actual[row] ?? null;
  return value !== null && expected.findIndex((v) => v !== null) === row + 1 ? { row, value } : undefined;
}

/** What a tooltip says of them, each only where it is known. */
export function forecastTip(name: string, { forecast, low, high }: { forecast: Known; low: Known; high: Known }, format: ChartFormat) {
  const named = (what: string) => (name ? `${name}, ${what.toLowerCase()}` : what);
  return [
    ...(forecast === null ? [] : [{ name: named(say("Forecast")), value: exact(forecast, format), dashed: true }]),
    ...(low === null || high === null ? [] : [{ name: named(say("Range")), value: `${exact(low, format)} – ${exact(high, format)}`, field: true }]),
  ];
}
