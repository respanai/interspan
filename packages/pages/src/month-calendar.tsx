"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flag } from "./flag";
import { dragMonth, isChosen, isOver, monthDay, monthDays, monthEventName, monthNumber, monthWeeks, moveMonthKey, withDraft, yearMonths, type MonthCalendarProps, type MonthDraft, type YearCalendarProps } from "./month";
import { say } from "./words";

/**
 * A month as a page: what happens on each day, written out in the day, and what runs over several days as one bar across them.
 * In an AppFrame with `fit` the weeks share the height of the window, and a full week grows, so nothing is ever cut to "+3".
 * What opens (an Inspector, a Dialog) and the way to another month are the page's. To pick a day, use a Field of type date.
 */
export function MonthCalendar(props: MonthCalendarProps<ReactNode>) {
  const { month, today, onAdd } = props;
  const root = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<MonthDraft | null>(null);
  return (
    <div ref={root} className="interspan-month" role="group" aria-label={props.label} data-dragging={flag(!!draft)} onPointerDown={(e) => dragMonth(e.currentTarget, e.nativeEvent, props, setDraft)}>
      <div className="interspan-month-names" aria-hidden="true">
        {monthDays().map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      {monthWeeks(month, withDraft(props.events, draft)).map(({ days, bars, lines }) => (
        <div key={days[0]} className="interspan-month-week" style={{ "--interspan-month-lines": Math.max(1, lines) } as CSSProperties}>
          {days.map((day, i) => (
            <div key={day} className="interspan-month-day" style={{ gridColumn: i + 1 }} data-day={day} data-chosen={flag(isChosen(draft, day))} data-outside={flag(!day.startsWith(month))} data-today={flag(day === today)}>
              {onAdd ? <button type="button" aria-label={say("Add on {date}", { date: monthDay(day) })} onClick={() => onAdd(day, day)} /> : null}
              <time dateTime={day} aria-current={day === today ? "date" : undefined}>
                {monthNumber(day)}
              </time>
            </div>
          ))}
          {bars.map(({ event, start, end, line, before, after }) => (
            <button
              key={event.id}
              type="button"
              className="interspan-month-event"
              style={{ gridColumn: `${start} / ${end + 1}`, gridRow: line + 2 }}
              data-event={event.id}
              data-tone={event.tone ?? "neutral"}
              data-over={flag(isOver(event, today))}
              data-long={flag(end - start > 1)}
              data-before={flag(before)}
              data-after={flag(after)}
              aria-label={monthEventName(event)}
              aria-current={event.id === props.selected ? "true" : undefined}
              aria-keyshortcuts={props.onMove && event.drag ? "Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown" : undefined}
              onClick={() => props.onOpen(event.id)}
              onKeyDown={(e) => moveMonthKey(e.nativeEvent, root.current, event, props, setDraft)}
            >
              {event.icon ? <span className="interspan-month-icon">{event.icon}</span> : null}
              <span className="interspan-month-words">
                <span className="interspan-month-title">{event.title}</span>
                {event.detail ? <span className="interspan-month-detail">{event.detail}</span> : null}
              </span>
              {props.onMove && event.drag === "ends" ? (
                <>
                  {before ? null : <span className="interspan-month-end" data-end="first" />}
                  {after ? null : <span className="interspan-month-end" data-end="last" />}
                </>
              ) : null}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A year in twelve small months, with the days that hold something marked. A press opens the month, in a MonthCalendar. */
export function YearCalendar(props: YearCalendarProps<ReactNode>) {
  return (
    <div className="interspan-year" role="group" aria-label={props.label}>
      {yearMonths(props.year, props.events).map(({ month, name, label, days, offset }) => (
        <button key={month} type="button" className="interspan-year-month" aria-label={label} aria-current={props.today?.startsWith(month) ? "date" : undefined} onClick={() => props.onOpen(month)}>
          <span className="interspan-year-name">{name}</span>
          <span className="interspan-year-days">
            {days.map(({ day, number, tone }, i) => (
              <span key={day} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined} data-tone={tone} data-today={flag(day === props.today)}>
                {number}
              </span>
            ))}
          </span>
        </button>
      ))}
    </div>
  );
}
