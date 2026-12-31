// What a month's grid is made of, in plain functions the React and the Solid build share. A day is yyyy-mm-dd, worked out in UTC.
import { sayDate } from "./words";

export type MonthEvent<Icon> = {
  id: string;
  title: string;
  /** Its first and its last day, yyyy-mm-dd: the same for one day. */
  first: string;
  last: string;
  /** A quieter line under the title: a value, a note, a time. */
  detail?: string;
  /** What kind it is, 16 square: an icon or an Avatar. On a phone it stands for the title. */
  icon?: Icon;
  /** How it went, for what can go well or not. neutral when left out. */
  tone?: "neutral" | "success" | "warning" | "error";
};

export type MonthCalendarProps<Icon> = {
  /** Names the month for a screen reader. */
  label: string;
  /** The month shown, yyyy-mm. */
  month: string;
  /** Today where the reader is, yyyy-mm-dd: its number is filled. */
  today?: string;
  events: MonthEvent<Icon>[];
  /** The id of the event that is open beside the month. */
  selected?: string;
  onOpen: (id: string) => void;
  /** Lets a day be pressed, to add something on it. */
  onAdd?: (day: string) => void;
};

/** An event in one week: its columns, 1 to 7, the line it stands on, and whether it goes on in the week before or after. */
export type MonthBar<Icon> = { event: MonthEvent<Icon>; start: number; end: number; line: number; before: boolean; after: boolean };
export type MonthWeek<Icon> = { days: string[]; bars: MonthBar<Icon>[]; lines: number };

const DAY = 86_400_000;
const at = (day: string) => Date.parse(`${day}T00:00:00Z`);
const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The weeks that hold the month, Sunday to Saturday. In each, longer events stand over shorter ones and share a line where they can. */
export function monthWeeks<Icon>(month: string, events: MonthEvent<Icon>[]): MonthWeek<Icon>[] {
  const first = at(`${month}-01`);
  const weeks: MonthWeek<Icon>[] = [];
  const ordered = events.toSorted((a, b) => a.first.localeCompare(b.first) || b.last.localeCompare(a.last));
  for (let from = first - new Date(first).getUTCDay() * DAY; weeks.length === 0 || dayOf(from).startsWith(month); from += 7 * DAY) {
    const days = [0, 1, 2, 3, 4, 5, 6].map((n) => dayOf(from + n * DAY));
    const start = dayOf(from);
    const end = dayOf(from + 6 * DAY);
    const taken: number[] = [];
    const bars = ordered.flatMap((event) => {
      if (event.last < start || event.first > end) return [];
      const column = event.first < start ? 1 : days.indexOf(event.first) + 1;
      const free = taken.findIndex((until) => until < column);
      const line = free < 0 ? taken.length : free;
      const until = event.last > end ? 7 : days.indexOf(event.last) + 1;
      taken[line] = until;
      return [{ event, start: column, end: until, line, before: event.first < start, after: event.last > end }];
    });
    weeks.push({ days, bars, lines: taken.length });
  }
  return weeks;
}

/** Sunday to Saturday. Jan 2, 2000 was a Sunday. */
export const monthDays = () => [2, 3, 4, 5, 6, 7, 8].map((date) => sayDate(Date.UTC(2000, 0, date), { weekday: "short", timeZone: "UTC" }));
export const monthDay = (day: string) => sayDate(at(day), { month: "long", day: "numeric", timeZone: "UTC" });
export const monthEventName = <Icon>({ title, detail, first, last }: MonthEvent<Icon>) =>
  [title, detail, first === last ? monthDay(first) : `${monthDay(first)} – ${monthDay(last)}`].filter(Boolean).join(", ");
