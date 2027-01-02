// The cells of a heat map: a year of days, a column to a week, one week of days in a line, or a week of hours, a line to a weekday.
// Plain functions, no framework, so every build shares them.

import { exact, type ChartFormat } from "./chart-format";
import type { Clock } from "./chart-time";
import { legendaryBand } from "./pixels";
import { isTimeZone, sayDate, zoneNameAt } from "./words";

/** How much happened on a day, written "2026-12-30". `off`: why nothing was due on it, such as Out of office. */
export type HeatDay = { day: string; value: number; off?: string };
/** How much happened in an hour of a weekday: 0 is Sunday, as `getDay()` counts, and hours run from 0 to 23. */
export type HeatHour = { weekday: number; hour: number; value: number };

/** One of the things a value adds up: the key of its number on a row, and its name. */
export type HeatPart<R> = { key: Extract<keyof R, string>; name: string };

type Shared<R> = {
  /** What it counts, for screen readers and the data table behind it. */
  label: string;
  /** What the numbers are, which says how they are written. */
  format?: ChartFormat;
  /** What a value adds up, when it is more than one thing. The tooltip then lists those above 0 by name in place of the sum. */
  parts?: readonly HeatPart<R>[];
  /** What a strong cell holds: one number, the same for every chart people compare. From it on a cell is the best, and each step below begins at half of the one over it. Left out, a chart's cells are ranked among themselves. */
  standard?: number;
  /** Other rows are on their way. The ones shown go faint and keep their place. */
  loading?: boolean;
  /** The time zone the rows are counted in. Left out, it is the TimeZone around it. An hour is read with its name, and a day where the TimeZone around it is another. */
  timeZone?: string;
};
export type HeatmapProps<D extends HeatDay, H extends HeatHour> =
  | (Shared<D> & {
      /** Days: a column to a week, the last year up to the latest row. */
      by: "day";
      /** A row for each day. One left out counts as 0. Left out while loading: the chart keeps its box and shows nothing. */
      data: readonly D[] | undefined;
      /** A calendar year, January to December, in place of the last year. `data` can hold more than one. */
      year?: number;
      /** The latest day is still running: it is outlined, and called so far. */
      partial?: boolean;
      /** A cell clicked, or Enter on the one in focus. A cell with no row chooses nothing, and a finger only shows its numbers. */
      onSelect?: (row: D) => void;
    })
  | (Shared<D> & {
      /** The week of the latest row, Monday to Sunday in one line, with the days to come drawn bare. Other rows may come along. */
      by: "week";
      data: readonly D[] | undefined;
      year?: never;
      partial?: boolean;
      onSelect?: (row: D) => void;
    })
  | (Shared<H> & {
      /** Hours: a line to a weekday, a column to an hour. */
      by: "hour";
      data: readonly H[] | undefined;
      year?: never;
      partial?: never;
      onSelect?: (row: H) => void;
    });

/** What a cell is a part of. */
export type HeatBy = "day" | "week" | "hour";

const WEEKS = 53;
const HOURS = 24;
const DAY = 86_400_000;
/** Between cells, and the ring around the one in focus. */
const GAP = 2;

/** One cell. Its step is 0 for none, 1 to 4, and 5 for the few best or those up to the standard. `isOut`: before the year shown, so it stays bare. `isLatest`: of the latest row. */
export type HeatCell = { row?: HeatDay | HeatHour; value: number; step: number; day?: string; weekday: number; hour: number; isOut?: boolean; isLatest?: boolean };

/**
 * The most a step from 1 to 4 holds. Each quarter of the cells with anything in them is a step, and of the last one the best
 * twentieth stand over it. They go by rank, so one huge day leaves the rest as they were. Of a few cells the
 * best alone stands over the fourth, and cells all alike are all the first.
 */
function limitsOf(values: number[]): number[] {
  const ranked = values.filter((v) => v > 0).sort((a, b) => a - b);
  return [0.25, 0.5, 0.75, 0.95].map((part) => ranked[Math.max(0, Math.min(Math.ceil(ranked.length * part) - 1, ranked.length - 2))] ?? 0);
}

/** Every cell in order: day after day from a Sunday 52 weeks back, the one a year starts after or the latest Monday, or hour after hour from Sunday's first. */
export function heatCells(by: HeatBy, rows: readonly (HeatDay | HeatHour)[], year?: number, standard?: number): HeatCell[] {
  const cells: HeatCell[] = [];
  if (!rows.length) return cells;
  if (by !== "hour") {
    const known = new Map<number, HeatDay>();
    for (const row of rows as readonly HeatDay[]) {
      const at = Date.parse(row.day.slice(0, 10));
      if (!Number.isNaN(at)) known.set(at, row);
    }
    if (!known.size) return cells;
    let latest = -Infinity;
    for (const at of known.keys()) latest = Math.max(latest, at);
    const start = year === undefined ? -Infinity : Date.UTC(year, 0, 1);
    const last = year === undefined ? latest : Math.min(latest, Date.UTC(year, 11, 31));
    if (last < start) return cells;
    const first = by === "week" ? last - ((new Date(last).getUTCDay() + 6) % 7) * DAY : year === undefined ? last - (new Date(last).getUTCDay() + (WEEKS - 1) * 7) * DAY : start - new Date(start).getUTCDay() * DAY;
    for (let at = first; at <= last; at += DAY) {
      const isOut = at < start;
      const row = isOut ? undefined : known.get(at);
      cells.push({ row, value: row?.value ?? 0, step: 0, day: new Date(at).toISOString().slice(0, 10), weekday: new Date(at).getUTCDay(), hour: 0, isOut, isLatest: at === latest });
    }
  } else {
    for (let i = 0; i < 7 * HOURS; i++) cells.push({ value: 0, step: 0, weekday: Math.floor(i / HOURS), hour: i % HOURS });
    for (const row of rows as readonly HeatHour[]) {
      const cell = cells[row.weekday * HOURS + row.hour];
      if (cell) Object.assign(cell, { row, value: row.value });
    }
  }
  // Against a standard, each step is twice the one before, so light days differ too. Parts that add up to it may fall a rounding short.
  const limits = standard === undefined ? limitsOf(cells.map((cell) => cell.value)) : [8, 4, 2, 1].map((part) => standard / part - standard * 1e-9);
  for (const cell of cells) if (cell.value > 0) cell.step = 1 + limits.filter((most) => cell.value > most).length;
  return cells;
}

type Named = readonly { key: string; name: string }[] | undefined;
const partOf = (cell: HeatCell | undefined, key: string) => Number((cell?.row as Record<string, unknown> | undefined)?.[key] ?? 0);

/** The rows a screen reader's table lists, in order, each with all the numbers it came with. */
export const heatRows = (cells: readonly HeatCell[]) => cells.filter((cell) => cell.row).map((cell) => ({ ...cell.row, ...cell }));

const offOf = (cell: HeatCell | undefined) => (cell?.day && (cell.row as HeatDay | undefined)?.off) || undefined;

/** What the tooltip says of a cell: its value alone, or each of its parts above 0. A day off with nothing on it says no 0. */
export function heatTip(cell: HeatCell | undefined, parts: Named, format: ChartFormat) {
  const done = parts?.filter(({ key }) => partOf(cell, key)).map(({ key, name }) => ({ name, value: exact(partOf(cell, key), format), isPlain: true }));
  if (done?.length) return done;
  return offOf(cell) && !cell?.value ? [] : [{ name: "", value: exact(parts ? 0 : (cell?.value ?? 0), format) }];
}
/** Over the tooltip: the cell's name, and why the day was off. */
export const heatTitle = (name: string, cell: HeatCell | undefined) => [name, offOf(cell)].filter(Boolean).join(" · ");

const weekdayName = (weekday: number, form: "short" | "long") => sayDate(Date.UTC(2000, 0, 2 + weekday), { weekday: form, timeZone: "UTC" });
/** As the other charts say an hour: 2:00 PM, and 2 PM over the plot. */
const hourName = (hour: number, hasMinutes: boolean) => sayDate(Date.UTC(2000, 0, 2, hour), { hour: "numeric", minute: hasMinutes ? "2-digit" : undefined, timeZone: "UTC" });

/** What a cell is called: Dec 30, 2026, or Monday, 2:00 PM PST. */
export function heatName(cell: HeatCell, clock: Clock, timeZone: string | undefined): string {
  if (cell.day) return clock.zonedTime(clock.timeOf(cell.day), DAY);
  const zone = timeZone && isTimeZone(timeZone) ? ` ${zoneNameAt(timeZone, Date.now())}` : "";
  return `${weekdayName(cell.weekday, "long")}, ${hourName(cell.hour, true)}${zone}`;
}

export type HeatGrid = ReturnType<typeof heatGrid>;

/**
 * Where the cells stand in a plot of a size chart.css sets. A year that fits fills the width. Where it doesn't, the cells keep
 * their least size, and the grid is wider than its plot, which scrolls to the rest. Of a calendar `year` the days to come are drawn too. In a wide week of hours the cells are wider than tall. Edges fall on whole pixels of the screen, so every cell is as large.
 */
export function heatGrid(by: HeatBy, cells: readonly HeatCell[], width: number, height: number, year?: number) {
  const isDay = by === "day";
  const isWeek = by === "week";
  const count = cells.length;
  const firstDay = Date.parse(cells[0]?.day ?? "");
  /** Every cell drawn: up to the latest, or to the end of the week or the year. */
  const whole = isWeek && count ? 7 : year === undefined || !count ? count : (Date.UTC(year, 11, 31) - firstDay) / DAY + 1;
  const weeks = Math.max(WEEKS, Math.ceil(whole / 7));
  const most = isDay ? weeks : isWeek ? 7 : HOURS;
  const isWhole = !isDay || !height || width / height > WEEKS / 7 - 0.05;
  /** How many fit at once. */
  const columns = isWhole ? most : Math.max(1, Math.min(most, Math.floor((width + GAP) / ((height + GAP) / 7) + 0.01)));
  const dots = globalThis.devicePixelRatio || 1;
  const size = Math.max(1, Math.floor(((width + GAP) / columns - GAP) * dots + 0.01) / dots);
  const tall = isDay || !height ? size : isWeek ? height : Math.min(size, Math.max(1, Math.floor(((height + GAP) / 7 - GAP) * dots + 0.01) / dots));
  const pitch = columns > 1 ? (width - size) / (columns - 1) : 0;
  const snap = (v: number) => Math.round(v * dots) / dots;
  const xOf = (column: number) => snap(column * pitch);
  const linePitch = Math.min(pitch, (height - tall) / 6);
  const yOf = (line: number) => snap(line * linePitch);
  /** All of the grid, as wide as the plot or wider. */
  const full = Math.max(width, snap((most - 1) * pitch) + size);
  /** The first cell of the year. */
  const start = Math.max(0, cells.findIndex((cell) => !cell.isOut));
  const placeOf = (i: number) => (isDay ? { x: xOf(Math.floor(i / 7)), y: yOf(i % 7) } : { x: xOf(i % most), y: yOf(Math.floor(i / most)) });
  const near = (v: number, end: number, step: number) => Math.min(end, Math.max(0, Math.floor((v + GAP / 2) / (step || 1))));

  const lines = (isWeek ? [] : [1, 3, 5]).map((line) => ({ at: height ? 1 - (yOf(line) + tall / 2) / height : 1 - (line + 0.5) / 7, label: weekdayName(line, "short") }));
  /** The months, weekdays or hours over a plot scrolled by `left`. */
  const headsAt = (left: number) => {
    const heads: { at: number; label: string }[] = [];
    if (!width || !count) return heads;
    if (isDay) {
      // A month is named over the week its first day is in, with 12 of air before it. January is its year, so two in one
      // chart are never alike, and takes the place of a December too close to it.
      let free = 0;
      for (let i = start; i < whole; i++) {
        const x = placeOf(i).x - left;
        if (x < -1 || x > width - size + 1) continue;
        const day = new Date(firstDay + i * DAY).toISOString().slice(0, 10);
        if (!day.endsWith("-01")) continue;
        const isYear = day.endsWith("-01-01");
        const label = sayDate(Date.parse(day), { ...(isYear ? { year: "numeric" } : { month: "short" }), timeZone: "UTC" });
        const from = Math.min(x, width - label.length * 8);
        if (from < free && !(isYear && heads.pop())) continue;
        heads.push({ at: x / width, label });
        free = from + label.length * 8 + 12;
      }
    } else if (isWeek) for (let day = 0; day < 7; day++) heads.push({ at: xOf(day) / width, label: weekdayName((day + 1) % 7, "short") });
    else for (const hour of [0, 6, 12, 18]) heads.push({ at: xOf(hour) / width, label: hourName(hour, false) });
    return heads;
  };

  return {
    full,
    /** How far it is scrolled at first: to the latest day at the end, or not at all where a year has only begun. */
    rest: Math.max(0, Math.min(full, placeOf(Math.max(0, count - 1)).x + size) - width),
    /** How far to scroll so that a cell stands in the plot, from where it is. */
    reveal: (i: number, left: number) => Math.max(placeOf(i).x + size - width, Math.min(left, placeOf(i).x)),
    /** How wide a cell is, and how tall. */
    size,
    tall,
    placeOf,
    lines,
    headsAt,
    /** A stroke across each day off that had nothing on it. */
    off: cells
      .map((cell, i) => {
        if (cell.step || !offOf(cell)) return "";
        const { x, y } = placeOf(i);
        return `M${x},${y + tall}L${x + size},${y}`;
      })
      .join(""),
    /** One path for each step, and three for the last: its bands. */
    paths: (() => {
      const paths = ["", "", "", "", ""];
      const bands = ["", "", ""];
      const [across, down] = [size / BITS, tall / BITS];
      cells.forEach((cell, i) => {
        if (i < start) return;
        const { x, y } = placeOf(i);
        if (cell.step < 5) paths[cell.step] += `M${x},${y}h${size}v${tall}h${-size}z`;
        else for (const bit of BAND_BITS) bands[bit.band] += `M${x + bit.x * across},${y + bit.y * down}h${bit.length * across}v${down}h${-bit.length * across}z`;
      });
      for (let i = count; i < whole; i++) {
        const { x, y } = placeOf(i);
        paths[0] += `M${x},${y}h${size}v${tall}h${-size}z`;
      }
      return [...paths.map((d, step) => ({ step, band: undefined, d })), ...bands.map((d, band) => ({ step: 5, band, d }))].filter((path) => path.d);
    })(),
    /** The cell under a point of the grid. None where no day has come yet, or before the year. */
    cellAt(x: number, y: number): number | null {
      const column = near(x, most - 1, pitch);
      const line = isWeek ? 0 : near(y, 6, linePitch);
      const i = isDay ? column * 7 + line : line * most + column;
      return i >= start && i < count ? i : null;
    },
    /** The cell a key moves to: across to the next week or hour, down to the next day, or across the days of one week. At an edge it stays. */
    move(key: string, now: number | null): number | undefined {
      const [across, down] = isDay ? [7, 1] : [1, isWeek ? 0 : HOURS];
      if (key === "Home") return start;
      if (key === "End") return count - 1;
      const by = { ArrowRight: across, ArrowLeft: -across, ArrowDown: down, ArrowUp: -down }[key];
      if (!by) return undefined;
      if (now === null || now < start) return by > 0 ? start : count - 1;
      return now + by >= start && now + by < count ? now + by : now;
    },
  };
}

// The best few are drawn in small squares: three bands from corner to corner, as a legendary badge is.
const BITS = 5;
const BAND_BITS: { x: number; y: number; length: number; band: number }[] = [];
for (let y = 0; y < BITS; y++)
  for (let x = 0; x < BITS; x++) {
    const band = legendaryBand(x, y);
    const last = BAND_BITS.at(-1);
    if (last && last.y === y && last.band === band) last.length++;
    else BAND_BITS.push({ x, y, length: 1, band });
  }
