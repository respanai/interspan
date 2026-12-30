// The rows behind a chart as someone reads them: a table's columns and cells, what a search finds, an order, a file.
// Plain functions, no framework, so every build shares them.
import { exact, precise, type ChartFormat } from "./chart-format";
import { stepOf, xKindOf, xNumber, type Clock } from "./chart-time";
import { say } from "./words";

/** One column of numbers: the key of its value in each row, and what the numbers are. */
export type RowsColumn = { key: string; name: string; format: ChartFormat };
/** One row: its words, a cell for each column, and what each is ordered by. Where the rows are in time, that is the time. */
export type RowsLine = { id: string; cells: string[]; order: (number | string | null)[] };

const numberAt = (row: object, key: string) => {
  const v = (row as Record<string, unknown>)[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};

/** What the column of dates or names is called: "Date", or its key as words, "providerName" as Provider name. */
export function nameOfX(rows: readonly object[], x: string): string {
  if (xKindOf(rows, x) === "time") return say("Date");
  const words = x.replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/[_\-\s]+/g, " ").trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Every row in words, as the chart's tooltip writes them. */
export function linesOfRows(rows: readonly object[], x: string, columns: readonly RowsColumn[], clock: Clock, partial: boolean): RowsLine[] {
  const kind = xKindOf(rows, x);
  const xs = rows.map((row, i) => xNumber(row, x, kind, i, clock));
  const step = kind === "time" ? stepOf(xs) : 1;
  // Exact, and with one precision down a column: $119.00 over $107.25.
  const said = columns.map((c) => {
    const values = rows.map((row) => numberAt(row, c.key));
    const texts = values.map((v) => exact(v, c.format));
    return texts.some((text) => text.includes(".")) ? values.map((v, i) => (v === null ? (texts[i] ?? "") : precise(v, c.format))) : texts;
  });
  return rows.map((row, i) => {
    const at = kind === "time" ? clock.zonedTime(xs[i] ?? 0, step) : String((row as Record<string, unknown>)[x]);
    return {
      id: String(i),
      cells: [partial && i === rows.length - 1 ? say("{date}, so far", { date: at }) : at, ...said.map((column) => column[i] ?? "")],
      order: [kind === "name" ? at : (xs[i] ?? 0), ...columns.map((c) => numberAt(row, c.key))],
    };
  });
}

/** The rows that hold every word typed, in the order asked for. A missing value comes last either way. */
export function pickLines(lines: readonly RowsLine[], query: string, sort: { column: number; direction: "ascending" | "descending" } | undefined): RowsLine[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = lines.filter((line) => {
    const said = line.cells.join(" ").toLowerCase();
    return words.every((word) => said.includes(word));
  });
  if (!sort) return found;
  const way = sort.direction === "ascending" ? 1 : -1;
  return found.sort((a, b) => {
    const [one, other] = [a.order[sort.column] ?? null, b.order[sort.column] ?? null];
    if (one === null || other === null) return one === other ? 0 : one === null ? 1 : -1;
    return way * (typeof one === "string" || typeof other === "string" ? String(one).localeCompare(String(other), "en", { numeric: true }) : one - other);
  });
}

/** A cell of the file. A name that starts as a formula would is held as text, so a spreadsheet never runs it. */
const cellOf = (value: unknown) => {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  const text = value instanceof Date ? value.toISOString() : String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** The rows as a CSV file: dates and numbers as they were given, not rounded or written for reading. */
export function csvOf(rows: readonly object[], x: string, columns: readonly RowsColumn[]): string {
  const keys = [x, ...columns.map((c) => c.key)];
  const lines = [[nameOfX(rows, x), ...columns.map((c) => c.name)], ...rows.map((row) => keys.map((key) => (row as Record<string, unknown>)[key]))];
  return lines.map((line) => line.map(cellOf).join(",")).join("\r\n");
}

/** Hands the reader a CSV file named after the chart: "Spend by model" is spend-by-model.csv. */
export function saveCsv(name: string, text: string) {
  // The mark at the start tells Excel the file is UTF-8.
  const address = URL.createObjectURL(new Blob(["\ufeff", text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = address;
  link.download = `${name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "chart"}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(address), 1000);
}

/** This page's address with the part's id at its end, so whoever opens it lands there. */
export function addressOf(id: string): string {
  const address = new URL(location.href);
  address.hash = id;
  return address.href;
}
