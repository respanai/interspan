// What a time says: how long ago it was, its day, or its moment. Everything is counted in one time zone and written by
// the same rules on a server and in every browser, so the words never change as a page wakes up.
// Plain functions, no framework, so every build shares them.

import { isTimeZone, localeOf, say, sayDate } from "./words";

/** A time as a page holds it: a Date, milliseconds, or text such as "2026-11-03T18:56:00Z". "2026-11-03" is that day in every zone. */
export type TimeValue = string | number | Date;
/** ago: "2 hours ago". day: "Nov 3, 2026". moment: ago within a day, then "Oct 27, 6:56 PM". */
export type TimeFormat = "ago" | "day" | "moment";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Two clocks never agree to the second. A time this little ahead has just been. */
const DRIFT = 5 * MINUTE;

/** Times with no zone around them are counted here, as a server can't know where the reader is. */
export const ZONE = "UTC";

/** A moment, or a whole day, which has no hour and no zone and is held as its midnight in London. */
type Moment = { at: number; isDay: boolean };

const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;
/** ISO 8601 and what databases write in its place: a space for the T, "+00" for "+00:00", more than three decimals. */
const WRITTEN = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?)\d*\s*(?:(Z|UTC)|([+-]\d{2}):?(\d{2})?)?$/i;

/** Browsers read the same text differently, or not at all, so it is put in the one form they share. With no zone it is UTC. */
function parse(text: string): number {
  const written = WRITTEN.exec(text.trim());
  if (!written) return Date.parse(text);
  const [, day, clock, , hours, minutes] = written;
  return Date.parse(`${day}T${clock}${hours ? `${hours}:${minutes ?? "00"}` : "Z"}`);
}

/** The time a value holds. Nothing, what can't be read, and the zero a database writes for no time, are none. */
export function momentOf(value: TimeValue | null | undefined): Moment | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const isDay = typeof value === "string" && DAY_ONLY.test(value);
  const at = isDay ? Date.parse(`${value}T00:00:00Z`) : typeof value === "string" ? parse(value) : Number(value);
  return Number.isFinite(at) && at !== 0 && Math.abs(at) <= 8.64e15 ? { at, isDay } : undefined;
}

const zoneOf = (zone: string | undefined) => (zone !== undefined && isTimeZone(zone) ? zone : ZONE);
const readers = new Map<string, Intl.DateTimeFormat>();
/** The day a moment falls on in a zone, as that day's midnight in London. Read as numbers and never shown. */
function dayIn(at: number, zone: string): number {
  const reader = readers.get(zone) ?? new Intl.DateTimeFormat("en-US", { year: "numeric", month: "numeric", day: "numeric", timeZone: zone });
  readers.set(zone, reader);
  const n: Record<string, number> = {};
  for (const part of reader.formatToParts(at)) if (part.type !== "literal") n[part.type] = Number(part.value);
  return Date.UTC(n.year ?? 1970, (n.month ?? 1) - 1, n.day ?? 1);
}

const YEAR = 365.2425 * DAY;
/** A twelfth of a year, so eleven months never read as twelve. */
const MONTH = YEAR / 12;
/** Each unit, how long it is, and how many make the next. */
const UNITS = [
  ["minute", MINUTE, 60],
  ["hour", HOUR, 24],
  ["day", DAY, 7],
  ["week", 7 * DAY, 5],
  ["month", MONTH, 12],
  ["year", YEAR, Infinity],
] as const;
const SHORT = { minute: "{count}m", hour: "{count}h", day: "{count}d", week: "{count}w", month: "{count}mo", year: "{count}y" } as const;

const relatives = new Map<string, Intl.RelativeTimeFormat>();
/** "2 hours ago", "in 5 days". What has passed counts whole units; what is to come takes the nearest, so 5 days ahead still says 5 a minute later. */
function sayAge(ahead: number, isShort: boolean): string {
  const span = Math.abs(ahead);
  const count = ahead > 0 ? Math.round : Math.floor;
  // Weeks end where a month begins, which is not after a whole number of them.
  const [unit, size] = UNITS.find(([name, length, most]) => (name === "week" ? span < MONTH : count(span / length) < most)) ?? UNITS[5];
  const n = Math.max(1, count(span / size));
  if (isShort) return say(ahead > 0 ? "in {age}" : "{age} ago", { age: say(SHORT[unit], { count: n }) });
  const locale = localeOf();
  const format = relatives.get(locale) ?? new Intl.RelativeTimeFormat(locale, { numeric: "always" });
  relatives.set(locale, format);
  return format.format(ahead > 0 ? n : -n, unit);
}

/** How long ago, or how far ahead. A day counts days: "today", then "1 day ago". */
export function ageOf({ at, isDay }: Moment, zone: string | undefined, now: number, isShort = false): string {
  const ahead = at - (isDay ? dayIn(now, zoneOf(zone)) : now);
  if (isDay && ahead === 0) return say("today");
  if (!isDay && ahead <= DRIFT && ahead > -MINUTE) return say("just now");
  return sayAge(ahead, isShort);
}

const CLOCK = { hour: "numeric", minute: "2-digit" } as const;
/** "Nov 3", or "Nov 3, 2026". A whole day is the same one in every zone. */
const dateOf = ({ at, isDay }: Moment, zone: string, hasYear: boolean) => sayDate(at, { month: "short", day: "numeric", year: hasYear ? "numeric" : undefined, timeZone: isDay ? ZONE : zone });
/** "6:56 PM", or "6:56 PM UTC". */
const clockOf = ({ at }: Moment, zone: string, isNamed: boolean) => sayDate(at, { ...CLOCK, timeZone: zone, timeZoneName: isNamed ? "short" : undefined });
/** "Nov 3, 6:56 PM". The two are said apart and joined here, as browsers each join them their own way. */
const bothOf = (time: Moment, zone: string, hasYear: boolean, isNamed = false) => (time.isDay ? dateOf(time, zone, hasYear) : `${dateOf(time, zone, hasYear)}, ${clockOf(time, zone, isNamed)}`);

/** The whole of it, with the zone it is counted in: "Nov 3, 2026, 6:56 PM UTC". A day has neither hour nor zone. */
function exactly(time: Moment, zone: string, until: Moment | undefined): string {
  if (!until || until.isDay !== time.isDay || until.at <= time.at) return bothOf(time, zone, true, true);
  const isSameDay = !time.isDay && dayIn(time.at, zone) === dayIn(until.at, zone);
  return say("{from} to {to}", { from: bothOf(time, zone, true), to: isSameDay ? clockOf(until, zone, true) : bothOf(until, zone, true, true) });
}

export type SaidTime = {
  text: string;
  /** What a tooltip says: the exact time, and under it the age where the words don't give it. Where the words are exact, the age alone. */
  exact?: string;
  age?: string;
};

/** What a time says in a format, and what its tooltip adds. Nothing is said twice. */
export function sayTime(time: Moment, { format, short, until, zone: name, now }: { format: TimeFormat; short?: boolean; until?: Moment; zone: string | undefined; now: number }): SaidTime {
  const zone = zoneOf(name);
  const exact = exactly(time, zone, until);
  const age = ageOf(time, zone, now, short);
  if (format === "ago") return { text: age, exact };
  if (format === "day") {
    const text = dateOf(time, zone, true);
    return text === exact ? { text } : { text, exact };
  }
  const today = dayIn(now, zone);
  if (time.isDay ? time.at === today : Math.abs(time.at - now) < DAY) return { text: age, exact };
  const day = time.isDay ? time.at : dayIn(time.at, zone);
  const isThisYear = new Date(day).getUTCFullYear() === new Date(today).getUTCFullYear();
  const text = bothOf(time, zone, !isThisYear);
  return text === exact ? { text, exact: age } : { text, exact, age };
}

/** The value a <time> carries for a machine. */
export const machineTime = (value: TimeValue, { at, isDay }: Moment) => (isDay ? String(value) : new Date(at).toISOString());

/** How long something has run: 0:42, 3:05, 1:04:09. */
export function elapsed(since: number, now: number): string {
  const seconds = Math.max(0, Math.floor((now - since) / SECOND));
  const pad = (n: number) => String(n).padStart(2, "0");
  const [hours, minutes] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60];
  return `${hours ? `${hours}:${pad(minutes)}` : minutes}:${pad(seconds % 60)}`;
}

// One clock for the page at each pace, however many times it shows. It runs only while something listens.
const clocks = new Map<number, { listeners: Set<() => void>; timer: ReturnType<typeof setInterval> }>();
export const AGES = 10 * SECOND;
export const SECONDS = SECOND;
export function onTick(pace: number, listener: () => void): () => void {
  const listeners = clocks.get(pace)?.listeners ?? new Set<() => void>();
  if (!clocks.has(pace)) clocks.set(pace, { listeners, timer: setInterval(() => listeners.forEach((tell) => tell()), pace) });
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    clearInterval(clocks.get(pace)?.timer);
    clocks.delete(pace);
  };
}
