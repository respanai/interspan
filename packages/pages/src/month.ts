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
  /** With onMove, what the reader may do with it. day: put it on another day. ends: also make it longer or shorter. */
  drag?: "day" | "ends";
};

export type MonthCalendarProps<Icon> = {
  /** Names the month for a screen reader. */
  label: string;
  /** The month shown, yyyy-mm. */
  month: string;
  /** Today where the reader is, yyyy-mm-dd: its number is filled, and what is over is quieter. */
  today?: string;
  events: MonthEvent<Icon>[];
  /** The id of the event that is open beside the month. */
  selected?: string;
  onOpen: (id: string) => void;
  /** Lets a day be pressed, and a mouse be drawn over several, to add something on them. */
  onAdd?: (first: string, last: string) => void;
  /** Lets an event with `drag` be moved, by mouse or with Alt and an arrow. It stays where it was put until what this returns has settled. */
  onMove?: (id: string, first: string, last: string) => unknown;
};

export type YearCalendarProps<Icon> = {
  /** Names the year for a screen reader. */
  label: string;
  /** The year shown, yyyy. */
  year: string;
  /** Today where the reader is, yyyy-mm-dd: its number is filled. */
  today?: string;
  /** The same as a MonthCalendar's: a day that holds one is marked, in its tone. */
  events: MonthEvent<Icon>[];
  /** Opens a month, yyyy-mm. */
  onOpen: (month: string) => void;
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

const shift = (day: string, n: number) => dayOf(at(day) + n * DAY);
const apart = (from: string, to: string) => (at(to) - at(from)) / DAY;

/** Where an event stands while it is moved, or without an `id` the days being chosen for a new one. */
export type MonthDraft = { id?: string; first: string; last: string };
export const withDraft = <Icon>(events: MonthEvent<Icon>[], draft: MonthDraft | null) =>
  draft?.id === undefined ? events : events.map((event) => (event.id === draft.id ? { ...event, first: draft.first, last: draft.last } : event));
export const isChosen = (draft: MonthDraft | null, day: string) => !!draft && draft.id === undefined && day >= draft.first && day <= draft.last;
/** What is over and had nothing to go well or badly. */
export const isOver = <Icon>(event: MonthEvent<Icon>, today: string | undefined) => !!today && event.last < today && (event.tone ?? "neutral") === "neutral";

const put = async <Icon>(props: MonthCalendarProps<Icon>, draft: MonthDraft & { id: string }, show: (draft: MonthDraft | null) => void) => {
  show(draft);
  try {
    await props.onMove?.(draft.id, draft.first, draft.last);
  } catch {
    // The page says why. Here it only goes back to where it was.
  } finally {
    show(null);
  }
};

/** A press of the mouse on a month: on an event it may become a move, on an event's end a stretch, and on a day a choice of days. A finger scrolls. */
export function dragMonth<Icon>(root: HTMLElement, e: PointerEvent, props: MonthCalendarProps<Icon>, show: (draft: MonthDraft | null) => void) {
  if (e.button !== 0 || e.pointerType === "touch" || !(e.target instanceof Element)) return;
  const dayAt = (x: number, y: number) =>
    document.elementsFromPoint(x, y).flatMap((el) => (el instanceof HTMLElement && root.contains(el) && el.dataset.day ? [el.dataset.day] : []))[0];
  const from = dayAt(e.clientX, e.clientY);
  const pressed = e.target.closest<HTMLElement>("[data-event]");
  const event = pressed && props.events.find((one) => one.id === pressed.dataset.event);
  const end = e.target.closest<HTMLElement>("[data-end]")?.dataset.end;
  if (!from || (pressed ? !event?.drag || !props.onMove : !props.onAdd)) return;
  let draft: MonthDraft | null = null;
  const follow = (now: PointerEvent) => {
    const to = dayAt(now.clientX, now.clientY);
    if (!to || (!draft && to === from)) return;
    if (!event) draft = to < from ? { first: to, last: from } : { first: from, last: to };
    else if (end === "first") draft = { id: event.id, first: to < event.last ? to : event.last, last: event.last };
    else if (end === "last") draft = { id: event.id, first: event.first, last: to > event.first ? to : event.first };
    else draft = { id: event.id, first: shift(event.first, apart(from, to)), last: shift(event.last, apart(from, to)) };
    show(draft);
  };
  const stop = () => {
    removeEventListener("pointermove", follow);
    removeEventListener("pointerup", drop);
    removeEventListener("pointercancel", leave);
    removeEventListener("keydown", escape, true);
  };
  const leave = () => {
    stop();
    draft = null;
    show(null);
  };
  const escape = (key: KeyboardEvent) => {
    if (key.key !== "Escape" || !draft) return;
    key.preventDefault();
    key.stopPropagation();
    leave();
    addEventListener("pointerup", quiet, { once: true });
  };
  // The click that ends a drag opens nothing. It comes right after the button is let go, if at all.
  const quiet = () => {
    const eat = (click: MouseEvent) => {
      click.preventDefault();
      click.stopPropagation();
    };
    addEventListener("click", eat, true);
    setTimeout(() => removeEventListener("click", eat, true));
  };
  const drop = () => {
    stop();
    if (!draft) return;
    const { first, last } = draft;
    quiet();
    if (event && (first !== event.first || last !== event.last)) void put(props, { id: event.id, first, last }, show);
    else {
      show(null);
      if (!event) props.onAdd?.(first, last);
    }
  };
  addEventListener("pointermove", follow);
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", leave);
  addEventListener("keydown", escape, true);
}

/** Alt and an arrow move the event a day or a week. With Shift, its last day alone. */
export function moveMonthKey<Icon>(e: KeyboardEvent, root: HTMLElement | null, event: MonthEvent<Icon>, props: MonthCalendarProps<Icon>, show: (draft: MonthDraft | null) => void) {
  const days = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (!days || !e.altKey || e.ctrlKey || e.metaKey || !event.drag || !props.onMove) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.shiftKey && event.drag !== "ends") return;
  const last = shift(event.last, days);
  const first = e.shiftKey ? event.first : shift(event.first, days);
  if (last < first) return;
  // In another week it is another button, which takes the focus over.
  const focus = () => [...(root?.querySelectorAll<HTMLElement>("[data-event]") ?? [])].find((el) => el.dataset.event === event.id)?.focus();
  void put(props, { id: event.id, first, last }, show).then(() => requestAnimationFrame(focus));
}

const LOUDNESS = ["neutral", "success", "warning", "error"] as const;
export type YearMonth = { month: string; name: string; label: string; days: { day: string; number: number; tone?: MonthEvent<unknown>["tone"] }[]; offset: number };

/** The twelve months of a year. A day that holds events carries the tone that most needs a look. */
export function yearMonths<Icon>(year: string, events: MonthEvent<Icon>[]): YearMonth[] {
  return [...Array(12).keys()].map((n) => {
    const first = dayOf(Date.UTC(Number(year), n, 1));
    const next = dayOf(Date.UTC(Number(year), n + 1, 1));
    const held = events.filter((event) => event.first < next && event.last >= first);
    const name = sayDate(at(first), { month: "long", timeZone: "UTC" });
    return {
      month: first.slice(0, 7),
      name,
      label: [name, ...held.map((event) => event.title)].join(", "),
      offset: new Date(at(first)).getUTCDay(),
      days: [...Array(apart(first, next)).keys()].map((i) => {
        const day = shift(first, i);
        const tones = held.filter((event) => event.first <= day && event.last >= day).map((event) => event.tone ?? "neutral");
        return { day, number: i + 1, tone: LOUDNESS.findLast((tone) => tones.includes(tone)) };
      }),
    };
  });
}

/** The day's number, and on the first of a month its name too. */
export const monthNumber = (day: string) => (day.endsWith("-01") ? sayDate(at(day), { month: "short", day: "numeric", timeZone: "UTC" }) : String(Number(day.slice(8))));
/** Sunday to Saturday. Jan 2, 2000 was a Sunday. */
export const monthDays = () => [2, 3, 4, 5, 6, 7, 8].map((date) => sayDate(Date.UTC(2000, 0, date), { weekday: "short", timeZone: "UTC" }));
export const monthDay = (day: string) => sayDate(at(day), { month: "long", day: "numeric", timeZone: "UTC" });
export const monthEventName = <Icon>({ title, detail, first, last }: MonthEvent<Icon>) =>
  [title, detail, first === last ? monthDay(first) : `${monthDay(first)} – ${monthDay(last)}`].filter(Boolean).join(", ");
