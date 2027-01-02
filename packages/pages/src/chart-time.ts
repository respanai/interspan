// The x axis of a chart: what its values are, and for times, round ones to name and words for them.
// Days, months and hours are counted where the reader is, or in the time zone the chart is given.
// Plain functions, no framework, so every build shares them.

import { isTimeZone, localeOf, sayDate, zoneNameAt } from "./words";

type Row = object;
export type XKind = "time" | "number" | "name";
const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;

export function xKindOf(rows: readonly Row[], key: string): XKind {
  const values = rows.map((r) => (r as Record<string, unknown>)[key]);
  if (values.length && values.every((v) => v instanceof Date || (typeof v === "string" && ISO_DATE.test(v)))) return "time";
  if (values.length && values.every((v) => typeof v === "number")) return "number";
  return "name";
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** The step between rows, so a time reads at the grain it was counted in. A day the clocks change on is still a day. */
export const stepOf = (times: readonly number[]) => {
  let step = Infinity;
  for (let i = 1; i < times.length; i++) step = Math.min(step, (times[i] ?? 0) - (times[i - 1] ?? 0));
  if (!Number.isFinite(step) || step <= 0) return DAY;
  return step >= DAY - HOUR ? Math.round(step / DAY) * DAY : step;
};

const FIXED = [MINUTE, 5 * MINUTE, 15 * MINUTE, 30 * MINUTE, HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR, DAY, 2 * DAY, 7 * DAY, 14 * DAY];
const MONTHS = [1, 3, 6, 12];

/** A date with no time ("2026-12-09") is that day where the days are counted: the browser would read it as midnight in
    London, which is the evening before in America, and every point would sit a day early. */
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** What a clock on the wall shows. Months count from 0, weekdays from Monday, as 0. */
type Wall = { year: number; month: number; day: number; hour: number; minute: number; second: number; weekday: number };

export type Clock = ReturnType<typeof makeClock>;

const clocks = new Map<string, Clock>();
const knownZone = (name: string | undefined) => (name !== undefined && isTimeZone(name) ? name : undefined);
/** The clock of the time zone a chart is given by its name ("UTC", "America/Los_Angeles"), or of the TimeZone around it, or of
    where the reader is. Each is made once. One the browser doesn't know is counted where the reader is: the chart is still
    drawn. */
export function clockOf(given: string | undefined, around?: string): Clock {
  const locale = localeOf();
  const key = `${locale} ${given ?? ""} ${around ?? ""}`;
  const known = clocks.get(key);
  if (known) return known;
  const clock = makeClock(knownZone(given ?? around), knownZone(around), locale);
  clocks.set(key, clock);
  return clock;
}

function makeClock(timeZone: string | undefined, around: string | undefined, locale: string) {
  const dateFormat = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone });
  const MONTH_DAY = dateFormat({ month: "short", day: "numeric" });
  const MONTH_YEAR = dateFormat({ month: "short", year: "numeric" });
  const MONTH_LONG = dateFormat({ month: "long", year: "numeric" });
  const MONTH = dateFormat({ month: "short" });
  const FULL_DATE = dateFormat({ month: "short", day: "numeric", year: "numeric" });
  // As every other time is said: 2:00 PM, or 14:00 in a language that counts to 24. Under an axis a whole hour is 2 PM.
  const timeIn = (t: number, hasMinutes: boolean) => sayDate(t, { hour: "numeric", minute: hasMinutes ? "2-digit" : undefined, timeZone });
  // Read as numbers and never shown, so it stays in digits every language can count with.
  const WALL = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23", timeZone });

  const wall = (t: number): Wall => {
    const n: Record<string, number> = {};
    for (const part of WALL.formatToParts(t)) if (part.type !== "literal") n[part.type] = Number(part.value);
    const { year = 1970, month = 1, day = 1, hour = 0, minute = 0, second = 0 } = n;
    return { year, month: month - 1, day, hour, minute, second, weekday: (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7 };
  };
  /** Midnight of a day, as a time. Days and months past the end of theirs run on into the next. */
  const midnight = (year: number, month: number, day: number) => {
    if (timeZone === undefined) return new Date(year, month, day).getTime();
    const wanted = Date.UTC(year, month, day);
    const ahead = (t: number) => {
      const w = wall(t);
      return Date.UTC(w.year, w.month, w.day, w.hour, w.minute, w.second) - Math.floor(t / 1000) * 1000;
    };
    // The zone's distance at that moment, not at the same hour in London: the clocks may change between the two.
    return wanted - ahead(wanted - ahead(wanted));
  };

  /** Round times from lo to hi, at most `most` of them: whole hours, midnights, Mondays, firsts of the month. */
  const roundTimes = (lo: number, hi: number, most: number): { ticks: number[]; interval: number } => {
    const span = hi - lo;
    const from = wall(lo);
    const ticks: number[] = [];
    const fixed = FIXED.find((i) => span / i <= most);
    if (fixed && fixed < DAY) {
      // From an hour up, every hour is walked and those on the step are kept, so 3-hourly ticks fall on 0, 3, 6 of the
      // clock wherever the data starts, and still do after the clocks change.
      const isHourly = fixed >= HOUR;
      const start = lo - (from.minute * 60 + from.second) * 1000 - (lo % 1000);
      for (let t = start; t <= hi; t += isHourly ? HOUR : fixed) if (t >= lo && (!isHourly || wall(t).hour % (fixed / HOUR) === 0)) ticks.push(t);
      return { ticks, interval: fixed };
    }
    const collect = (at: (i: number) => number) => {
      for (let i = 0; ; i++) {
        const t = at(i);
        if (t > hi) return ticks;
        if (t >= lo) ticks.push(t);
      }
    };
    if (fixed) {
      const days = fixed / DAY;
      const start = from.day - (days >= 7 ? from.weekday : 0);
      return { ticks: collect((i) => midnight(from.year, from.month, start + i * days)), interval: fixed };
    }
    const months = MONTHS.find((m) => span / (m * 30 * DAY) <= most) ?? 12 * Math.ceil(span / (365 * DAY) / most);
    const start = Math.ceil(from.month / months) * months;
    return { ticks: collect((i) => midnight(from.year, start + i * months, 1)), interval: months * 30 * DAY };
  };

  const isMidnight = (t: number) => {
    const w = wall(t);
    return w.hour === 0 && w.minute === 0;
  };
  /** A time under the axis. Midnight in an hourly axis shows the day, January in a monthly one the year. */
  const shortTime = (t: number, interval: number, spansYears: boolean) => {
    if (interval < DAY) return isMidnight(t) ? MONTH_DAY.format(t) : timeIn(t, wall(t).minute > 0);
    if (interval >= 28 * DAY) return (spansYears || wall(t).month === 0 ? MONTH_YEAR : MONTH).format(t);
    return MONTH_DAY.format(t);
  };

  const longTime = (t: number, step: number) => {
    if (step < DAY) return `${MONTH_DAY.format(t)}, ${timeIn(t, true)}`;
    return (step >= 28 * DAY ? MONTH_LONG : FULL_DATE).format(t);
  };

  return {
    /** A row's time. A date with no time is that day's midnight here. */
    timeOf(v: string) {
      const m = DATE_ONLY.exec(v);
      return m ? midnight(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : Date.parse(v);
    },
    yearOf: (t: number) => wall(t).year,
    /** The minute of its day, as the clock on the wall has it: 90.5 at half past one and 30 seconds. */
    minuteOf(t: number) {
      const { hour, minute, second } = wall(t);
      return hour * 60 + minute + second / 60;
    },
    /** A time in a tooltip, at the grain of the data: Dec 12, 2:00 PM / Dec 12, 2026 / December 2026. */
    longTime,
    /** The same with the zone it is counted in: Dec 12, 2:00 PM UTC. A day has it only where the page around counts in another. */
    zonedTime(t: number, step: number) {
      if (timeZone === undefined) return longTime(t, step);
      const zone = zoneNameAt(timeZone, t);
      const isNamed = step < DAY || (around !== undefined && zone !== zoneNameAt(around, t));
      return isNamed ? `${longTime(t, step)} ${zone}` : longTime(t, step);
    },
    shortTime,
    /** The bars to name where rows are closer than a day: those on round hours, and each day at its first bar. Where days are
     * all that fit, every one, every other or every third, counted from the last. None where fewer than two are. */
    hourLabels(times: readonly number[], step: number, most: number): { row: number; label: string }[] {
      const lo = times[0] ?? 0;
      const hi = times.at(-1) ?? 0;
      if (step >= DAY || times.length < 2) return [];
      const { ticks, interval } = roundTimes(lo, hi, most);
      const isDays = interval >= DAY;
      const labels = (isDays ? roundTimes(lo, hi, Math.ceil((hi - lo) / DAY)).ticks : ticks).flatMap((t) => {
        // An hour with no row has no bar to stand under. A day has its first one, whenever that is.
        const until = t + (isMidnight(t) ? DAY - HOUR : step);
        const row = times.findIndex((at) => at >= t && at < until);
        return row < 0 ? [] : [{ row, label: shortTime(t, interval, false) }];
      });
      const every = isDays ? Math.ceil(labels.length / most) : 1;
      return labels.length < 2 ? [] : labels.filter((_, i) => (labels.length - 1 - i) % every === 0);
    },
    /** Round times to name. Where fewer than two fall in the range, the first and last times stand instead. */
    timeTicks(lo: number, hi: number, most: number): { ticks: number[]; interval: number } {
      const round = roundTimes(lo, hi, most);
      return round.ticks.length >= 2 ? round : { ticks: hi > lo ? [lo, hi] : [lo], interval: round.interval };
    },
  };
}

/** The x value as a number on its axis: a time in ms, the number itself, or the row's place. */
export function xNumber(row: Row, key: string, kind: XKind, index: number, clock: Clock): number {
  const v = (row as Record<string, unknown>)[key];
  if (kind === "time") return v instanceof Date ? v.getTime() : clock.timeOf(String(v));
  if (kind === "number") return Number(v);
  return index;
}
