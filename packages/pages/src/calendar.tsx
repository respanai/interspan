"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flag } from "./flag";
import { say, sayDate } from "./words";
import { readingKey } from "./tab-stops";

// Days are yyyy-mm-dd strings, worked out in UTC, so a day never shifts with the time zone it is read in.
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date) => date.toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => {
  const d = toDate(day);
  d.setUTCDate(d.getUTCDate() + n);
  return toDay(d);
};
const addMonths = (day: string, n: number) => {
  const d = toDate(day);
  const date = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(date, last));
  return toDay(d);
};
/** Today where the reader is. */
export const today = () => {
  const d = new Date();
  return toDay(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())));
};
/** The day, or the nearest that can be picked: the keys start on a day that takes them. */
const within = (day: string, min: string | undefined, max: string | undefined) => (min !== undefined && day < min ? min : max !== undefined && day > max ? max : day);
const monthName = (day: string) => sayDate(toDate(day), { month: "long", year: "numeric", timeZone: "UTC" });
const fullDay = (day: string) => sayDate(toDate(day), { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
/** A day as people write it: Dec 1, 2026. */
export const formatDay = (day: string) => sayDate(toDate(day), { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
/** Sunday to Saturday: each day's letter and its name. Jan 2, 2000 was a Sunday. */
const weekdays = () =>
  [2, 3, 4, 5, 6, 7, 8].map((date) => {
    const day = Date.UTC(2000, 0, date);
    return [sayDate(day, { weekday: "narrow", timeZone: "UTC" }), sayDate(day, { weekday: "long", timeZone: "UTC" })] as const;
  });

/**
 * A month of days to pick from. One day, or the two ends of a span with the days between them filled.
 * The keys work as in any calendar: arrows move a day or a week, Page Up and Page Down a month, Home and End the week's ends,
 * Enter or Space picks. The keys stop at the first and last day that can be picked. Only the day they are on takes Tab, so
 * the month is one stop.
 */
export function Calendar(props: { from: string; to: string; min?: string; max?: string; onPick: (day: string) => void; autoFocus?: boolean }) {
  const [focus, setFocus] = useState(within(props.to || props.from || today(), props.min, props.max));
  const grid = useRef<HTMLTableElement>(null);
  const isKeying = useRef(props.autoFocus ?? false);
  const first = `${focus.slice(0, 7)}-01`;
  const start = addDays(first, -toDate(first).getUTCDay());
  // Always six, so the panel and its arrows stay where they are from month to month.
  const weeks: string[][] = [];
  for (let day = start; weeks.length < 6; ) {
    const week: string[] = [];
    for (let i = 0; i < 7; i++, day = addDays(day, 1)) week.push(day);
    weeks.push(week);
  }
  const now = today();
  const isOut = (day: string) => (props.min !== undefined && day < props.min) || (props.max !== undefined && day > props.max);

  // The day the keys moved to takes focus, in whichever month it fell.
  useEffect(() => {
    if (!isKeying.current) return;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${focus}"]`)?.focus({ preventScroll: true });
  }, [focus]);

  const move = (to: string) => {
    isKeying.current = true;
    setFocus(to);
  };
  // The month buttons keep focus, so a second press steps again.
  const step = (n: number) => {
    isKeying.current = false;
    const to = addMonths(focus, n);
    const near = within(to, props.min, props.max);
    setFocus(near.slice(0, 7) === to.slice(0, 7) ? near : to);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const weekday = toDate(focus).getUTCDay();
    const key = readingKey(e);
    const to =
      key === "ArrowLeft"
        ? addDays(focus, -1)
        : key === "ArrowRight"
          ? addDays(focus, 1)
          : key === "ArrowUp"
            ? addDays(focus, -7)
            : key === "ArrowDown"
              ? addDays(focus, 7)
              : key === "PageUp"
                ? addMonths(focus, -1)
                : key === "PageDown"
                  ? addMonths(focus, 1)
                  : key === "Home"
                    ? addDays(focus, -weekday)
                    : key === "End"
                      ? addDays(focus, 6 - weekday)
                      : null;
    if (to === null) return;
    e.preventDefault();
    move(within(to, props.min, props.max));
  };

  return (
    <div className="interspan-calendar">
      <div className="interspan-calendar-head">
        <span className="interspan-calendar-month" aria-live="polite">
          {monthName(first)}
        </span>
        <button type="button" className="interspan-calendar-step" data-step="back" aria-label={say("Previous month")} onClick={() => step(-1)} />
        <button type="button" className="interspan-calendar-step" data-step="on" aria-label={say("Next month")} onClick={() => step(1)} />
      </div>
      <table ref={grid} className="interspan-calendar-days" role="grid" aria-label={monthName(first)} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {weekdays().map(([letter, name]) => (
              <th key={name} scope="col" abbr={name}>
                {letter}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                const isInMonth = day.slice(0, 7) === first.slice(0, 7);
                if (!isInMonth) return <td key={day} />;
                const isEnd = day === props.from || day === props.to;
                const isBetween = props.from !== "" && props.to !== "" && day > props.from && day < props.to;
                return (
                  <td key={day} data-between={flag(isBetween)} data-start={flag(isEnd && day === props.from && props.to > props.from)} data-end={flag(isEnd && day === props.to && props.to > props.from)}>
                    <button
                      type="button"
                      data-day={day}
                      data-today={flag(day === now)}
                      aria-label={fullDay(day)}
                      aria-pressed={isEnd}
                      aria-current={day === now ? "date" : undefined}
                      tabIndex={day === focus ? 0 : -1}
                      disabled={isOut(day)}
                      onClick={() => {
                        setFocus(day);
                        props.onPick(day);
                      }}
                    >
                      {Number(day.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
