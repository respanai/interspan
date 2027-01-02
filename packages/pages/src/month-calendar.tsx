"use client";
import { useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { flag } from "./flag";
import { besideMonth, besideYear, centerPage, dragMonth, fitWeek, holdMonth, isChosen, isOver, isPhone, LEAST_ROOM, monthDay, monthDayAt, monthDays, monthEventName, monthNumber, monthRoom, monthWeeks, moveMonthKey, turnPages, watchPhone, withDraft, yearMonths, type MonthCalendarProps, type MonthDraft, type MonthEvent, type YearCalendarProps } from "./month";
import { Popover } from "./popover";
import { say } from "./words";

/**
 * A month as a page: what happens on each day, written out in the day, and what runs over several days as one bar across them.
 * Every month is six weeks of one height, so nothing moves from one month to the next. In an AppFrame with `fit` they share the
 * height of the window. What a day has no room for is behind its "+3".
 * What opens (an Inspector, a Dialog) and the way to another month are the page's. To pick a day, use a Field of type date.
 */
export function MonthCalendar(props: MonthCalendarProps<ReactNode>) {
  const { month, today, onAdd } = props;
  const root = useRef<HTMLDivElement>(null);
  const isOnPhone = useSyncExternalStore(watchPhone, isPhone, () => false);
  const onDay = isOnPhone ? props.onDay : undefined;
  const press = onDay ?? onAdd;
  const [draft, setDraft] = useState<MonthDraft | null>(null);
  const [room, setRoom] = useState(LEAST_ROOM);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const now = monthRoom(el);
      if (now) setRoom((was) => (was.room === now.room && was.line === now.line ? was : now));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    const free = holdMonth(el);
    return () => {
      observer.disconnect();
      free();
    };
  }, []);
  return (
    <div ref={root} className="interspan-month" role="group" aria-label={props.label} data-dragging={flag(!!draft)} data-phone={flag(isOnPhone)} onPointerDown={(e) => dragMonth(e.currentTarget, e.nativeEvent, props, setDraft)}>
      <div className="interspan-month-names" aria-hidden="true">
        {monthDays(isOnPhone).map((name, i) => (
          <span key={i}>{name}</span>
        ))}
      </div>
      <Pages page={month} beside={props.onMonth && isOnPhone ? besideMonth : undefined} onTurn={props.onMonth}>
        {(shown) => (
          <>
            {monthWeeks(shown, withDraft(props.events, draft)).map((week, n) => {
              const { days } = week;
              const { bars, lines, words, more } = fitWeek(week, room, draft?.id ?? props.selected);
              return (
                <div key={n} className="interspan-month-week" data-words={words} style={{ "--interspan-month-lines": Math.max(1, lines), "--interspan-month-words": words } as CSSProperties}>
                  {days.map((day, i) => (
                    <div key={day} className="interspan-month-day" style={{ gridColumn: i + 1 }} data-day={day} data-chosen={flag(isChosen(draft, day))} data-outside={flag(!day.startsWith(shown))} data-today={flag(day === today)}>
                      {press ? <button type="button" aria-label={press === onDay ? monthDay(day) : say("Add on {date}", { date: monthDay(day) })} onClick={() => press(day, day)} /> : null}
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
                      data-held={flag(event.id === draft?.id)}
                      aria-label={monthEventName(event)}
                      aria-current={event.id === props.selected ? "true" : undefined}
                      aria-keyshortcuts={props.onMove && event.drag ? "Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown" : undefined}
                      onClick={(e) => {
                        // A key or a screen reader presses the event itself.
                        const day = onDay && e.detail ? monthDayAt(e.currentTarget.parentElement ?? e.currentTarget, e.clientX, e.clientY) : undefined;
                        if (day) onDay?.(day);
                        else props.onOpen(event.id);
                      }}
                      onKeyDown={(e) => moveMonthKey(e.nativeEvent, root.current, event, props, setDraft)}
                    >
                      <MonthWords event={event} />
                      {props.onMove && event.drag === "ends" ? (
                        <>
                          {before ? null : <span className="interspan-month-end" data-end="first" />}
                          {after ? null : <span className="interspan-month-end" data-end="last" />}
                        </>
                      ) : null}
                    </button>
                  ))}
                  {more.map(({ day, column, count, events }) => (
                    <div key={day} className="interspan-month-more" style={{ gridColumn: column, gridRow: lines + 2 }}>
                      {onDay ? (
                        <span>{`+${count}`}</span>
                      ) : (
                        <Popover variant="inline" label={`+${count}`} title={monthDay(day)} width="fit">
                          {(close) => (
                            <div className="interspan-month-all">
                              {events.map((event) => (
                                <button
                                  key={event.id}
                                  type="button"
                                  className="interspan-month-event"
                                  data-tone={event.tone ?? "neutral"}
                                  aria-label={monthEventName(event)}
                                  onClick={() => {
                                    close();
                                    props.onOpen(event.id);
                                  }}
                                >
                                  <MonthWords event={event} />
                                </button>
                              ))}
                            </div>
                          )}
                        </Popover>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </>
        )}
      </Pages>
    </div>
  );
}

/** One page, or with `beside` the one before and after it too, to be turned by a finger. */
function Pages(props: { page: string; beside?: (page: string, by: number) => string; onTurn?: (page: string) => void; children: (page: string) => ReactNode }) {
  const { page, beside } = props;
  const pages = useRef<HTMLDivElement>(null);
  const turn = useRef<(by: number) => void>(undefined);
  useLayoutEffect(() => {
    turn.current = (by) => beside && props.onTurn?.(beside(page, by));
  });
  useLayoutEffect(() => {
    if (beside && pages.current) return turnPages(pages.current, (by) => turn.current?.(by));
  }, [beside]);
  useLayoutEffect(() => {
    if (beside && pages.current) centerPage(pages.current);
  }, [beside, page]);
  if (!beside) return props.children(page);
  return (
    <div ref={pages} className="interspan-month-pages">
      {[-1, 0, 1].map((by) => {
        const shown = by ? beside(page, by) : page;
        return (
          <div key={shown} className="interspan-month-page" inert={by !== 0} aria-hidden={by !== 0 || undefined}>
            {props.children(shown)}
          </div>
        );
      })}
    </div>
  );
}

function MonthWords({ event }: { event: MonthEvent<ReactNode> }) {
  return (
    <>
      {event.icon ? <span className="interspan-month-icon">{event.icon}</span> : null}
      <span className="interspan-month-words">
        <span className="interspan-month-title">{event.title}</span>
        {event.detail ? <span className="interspan-month-detail">{event.detail}</span> : null}
      </span>
    </>
  );
}

/** A year in twelve small months, with the days that hold something marked. A press opens the month, in a MonthCalendar. */
export function YearCalendar(props: YearCalendarProps<ReactNode>) {
  const isOnPhone = useSyncExternalStore(watchPhone, isPhone, () => false);
  const isTurned = props.onYear && isOnPhone;
  const months = (year: string) => (
    <div className="interspan-year" role={isTurned ? undefined : "group"} aria-label={isTurned ? undefined : props.label}>
      {yearMonths(year, props.events).map(({ month, name, label, days, offset }) => (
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
  if (!isTurned) return months(props.year);
  return (
    <div className="interspan-year-turned" role="group" aria-label={props.label}>
      <Pages page={props.year} beside={besideYear} onTurn={props.onYear}>
        {months}
      </Pages>
    </div>
  );
}
