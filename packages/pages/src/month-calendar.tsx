"use client";
import type { CSSProperties, ReactNode } from "react";
import { flag } from "./flag";
import { monthDay, monthDays, monthEventName, monthWeeks, type MonthCalendarProps } from "./month";
import { say } from "./words";

/**
 * A month as a page: what happens on each day, written out in the day, and what runs over several days as one bar across them.
 * In an AppFrame with `fit` the weeks share the height of the window, and a full week grows, so nothing is ever cut to "+3".
 * What opens (an Inspector, a Dialog) and the way to another month are the page's. To pick a day, use a Field of type date.
 */
export function MonthCalendar(props: MonthCalendarProps<ReactNode>) {
  const { month, today, onAdd } = props;
  return (
    <div className="interspan-month" role="group" aria-label={props.label}>
      <div className="interspan-month-names" aria-hidden="true">
        {monthDays().map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      {monthWeeks(month, props.events).map(({ days, bars, lines }) => (
        <div key={days[0]} className="interspan-month-week" style={{ "--interspan-month-lines": Math.max(1, lines) } as CSSProperties}>
          {days.map((day, i) => (
            <div key={day} className="interspan-month-day" style={{ gridColumn: i + 1 }} data-outside={flag(!day.startsWith(month))} data-today={flag(day === today)}>
              {onAdd ? <button type="button" aria-label={say("Add on {date}", { date: monthDay(day) })} onClick={() => onAdd(day)} /> : null}
              <time dateTime={day} aria-current={day === today ? "date" : undefined}>
                {Number(day.slice(8))}
              </time>
            </div>
          ))}
          {bars.map(({ event, start, end, line, before, after }) => (
            <button
              key={event.id}
              type="button"
              className="interspan-month-event"
              style={{ gridColumn: `${start} / ${end + 1}`, gridRow: line + 2 }}
              data-tone={event.tone ?? "neutral"}
              data-long={flag(end - start > 1)}
              data-before={flag(before)}
              data-after={flag(after)}
              aria-label={monthEventName(event)}
              aria-current={event.id === props.selected ? "true" : undefined}
              onClick={() => props.onOpen(event.id)}
            >
              {event.icon ? <span className="interspan-month-icon">{event.icon}</span> : null}
              <span className="interspan-month-words">
                <span className="interspan-month-title">{event.title}</span>
                {event.detail ? <span className="interspan-month-detail">{event.detail}</span> : null}
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
