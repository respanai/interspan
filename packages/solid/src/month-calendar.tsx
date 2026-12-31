import { createMemo, createSignal, For, onCleanup, onMount, Show, type JSX } from "solid-js";
import { flag } from "./flag";
import { Keyed } from "./keyed";
import { dragMonth, fitWeek, isChosen, isOver, LEAST_ROOM, monthDay, monthDays, monthEventName, monthNumber, monthRoom, monthWeeks, moveMonthKey, withDraft, yearMonths, type MonthCalendarProps, type MonthDraft, type MonthEvent, type YearCalendarProps } from "./month";
import { Popover } from "./popover";
import { say } from "./words";

/**
 * A month as a page: what happens on each day, written out in the day, and what runs over several days as one bar across them.
 * Every month is six weeks of one height, so nothing moves from one month to the next. In an AppFrame with `fit` they share the
 * height of the window. What a day has no room for is behind its "+3".
 * What opens (an Inspector, a Dialog) and the way to another month are the page's. To pick a day, use a Field of type date.
 */
export function MonthCalendar(props: MonthCalendarProps<JSX.Element>) {
  let root!: HTMLDivElement;
  const [draft, setDraft] = createSignal<MonthDraft | null>(null);
  const [room, setRoom] = createSignal(LEAST_ROOM, { equals: (a, b) => a.room === b.room && a.line === b.line });
  onMount(() => {
    const measure = () => setRoom((was) => monthRoom(root) ?? was);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    onCleanup(() => observer.disconnect());
  });
  const weeks = createMemo(() =>
    monthWeeks(props.month, withDraft(props.events, draft())).map((week, place) => ({ place, days: week.days, ...fitWeek(week, room(), draft()?.id ?? props.selected) })),
  );
  return (
    <div ref={root} class="interspan-month" role="group" aria-label={props.label} data-dragging={flag(!!draft())} onPointerDown={(e) => dragMonth(e.currentTarget, e, props, setDraft)}>
      <div class="interspan-month-names" aria-hidden="true">
        <For each={monthDays()}>{(name) => <span>{name}</span>}</For>
      </div>
      <Keyed each={weeks()} by={(week) => String(week.place)}>
        {(week) => (
          <div class="interspan-month-week" style={{ "--interspan-month-lines": Math.max(1, week().lines), "--interspan-month-words": week().words }}>
            <For each={week().days}>
              {(day, i) => (
                <div class="interspan-month-day" style={{ "grid-column": i() + 1 }} data-day={day} data-chosen={flag(isChosen(draft(), day))} data-outside={flag(!day.startsWith(props.month))} data-today={flag(day === props.today)}>
                  <Show when={props.onAdd}>
                    <button type="button" aria-label={say("Add on {date}", { date: monthDay(day) })} onClick={() => props.onAdd?.(day, day)} />
                  </Show>
                  <time dateTime={day} aria-current={day === props.today ? "date" : undefined}>
                    {monthNumber(day)}
                  </time>
                </div>
              )}
            </For>
            <Keyed each={week().bars} by={(bar) => bar.event.id}>
              {(bar) => (
                <button
                  type="button"
                  class="interspan-month-event"
                  style={{ "grid-column": `${bar().start} / ${bar().end + 1}`, "grid-row": bar().line + 2 }}
                  data-event={bar().event.id}
                  data-tone={bar().event.tone ?? "neutral"}
                  data-over={flag(isOver(bar().event, props.today))}
                  data-long={flag(bar().end - bar().start > 1)}
                  data-before={flag(bar().before)}
                  data-after={flag(bar().after)}
                  aria-label={monthEventName(bar().event)}
                  aria-current={bar().event.id === props.selected ? "true" : undefined}
                  aria-keyshortcuts={props.onMove && bar().event.drag ? "Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown" : undefined}
                  onClick={() => props.onOpen(bar().event.id)}
                  onKeyDown={(e) => moveMonthKey(e, root, bar().event, props, setDraft)}
                >
                  <MonthWords event={bar().event} />
                  <Show when={props.onMove && bar().event.drag === "ends"}>
                    <Show when={!bar().before}>
                      <span class="interspan-month-end" data-end="first" />
                    </Show>
                    <Show when={!bar().after}>
                      <span class="interspan-month-end" data-end="last" />
                    </Show>
                  </Show>
                </button>
              )}
            </Keyed>
            <Keyed each={week().more} by={(more) => more.day}>
              {(more) => (
                <div class="interspan-month-more" style={{ "grid-column": more().column, "grid-row": week().lines + 2 }}>
                  <Popover variant="inline" label={`+${more().count}`} title={monthDay(more().day)} width="fit">
                    {(close) => (
                      <div class="interspan-month-all">
                        <For each={more().events}>
                          {(event) => (
                            <button
                              type="button"
                              class="interspan-month-event"
                              data-tone={event.tone ?? "neutral"}
                              aria-label={monthEventName(event)}
                              onClick={() => {
                                close();
                                props.onOpen(event.id);
                              }}
                            >
                              <MonthWords event={event} />
                            </button>
                          )}
                        </For>
                      </div>
                    )}
                  </Popover>
                </div>
              )}
            </Keyed>
          </div>
        )}
      </Keyed>
    </div>
  );
}

function MonthWords(props: { event: MonthEvent<JSX.Element> }) {
  return (
    <>
      <Show when={props.event.icon}>
        <span class="interspan-month-icon">{props.event.icon}</span>
      </Show>
      <span class="interspan-month-words">
        <span class="interspan-month-title">{props.event.title}</span>
        <Show when={props.event.detail}>
          <span class="interspan-month-detail">{props.event.detail}</span>
        </Show>
      </span>
    </>
  );
}

/** A year in twelve small months, with the days that hold something marked. A press opens the month, in a MonthCalendar. */
export function YearCalendar(props: YearCalendarProps<JSX.Element>) {
  return (
    <div class="interspan-year" role="group" aria-label={props.label}>
      <Keyed each={yearMonths(props.year, props.events)} by={(one) => one.month}>
        {(one) => (
          <button type="button" class="interspan-year-month" aria-label={one().label} aria-current={props.today?.startsWith(one().month) ? "date" : undefined} onClick={() => props.onOpen(one().month)}>
            <span class="interspan-year-name">{one().name}</span>
            <span class="interspan-year-days">
              <For each={one().days}>
                {({ day, number, tone }, i) => (
                  <span style={i() === 0 ? { "grid-column-start": one().offset + 1 } : undefined} data-tone={tone} data-today={flag(day === props.today)}>
                    {number}
                  </span>
                )}
              </For>
            </span>
          </button>
        )}
      </Keyed>
    </div>
  );
}
