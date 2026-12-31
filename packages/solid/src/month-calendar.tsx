import { createMemo, createSignal, For, Show, type JSX } from "solid-js";
import { flag } from "./flag";
import { Keyed } from "./keyed";
import { dragMonth, isChosen, isOver, monthDay, monthDays, monthEventName, monthNumber, monthWeeks, moveMonthKey, withDraft, yearMonths, type MonthCalendarProps, type MonthDraft, type YearCalendarProps } from "./month";
import { say } from "./words";

/**
 * A month as a page: what happens on each day, written out in the day, and what runs over several days as one bar across them.
 * In an AppFrame with `fit` the weeks share the height of the window, and a full week grows, so nothing is ever cut to "+3".
 * What opens (an Inspector, a Dialog) and the way to another month are the page's. To pick a day, use a Field of type date.
 */
export function MonthCalendar(props: MonthCalendarProps<JSX.Element>) {
  let root!: HTMLDivElement;
  const [draft, setDraft] = createSignal<MonthDraft | null>(null);
  const weeks = createMemo(() => monthWeeks(props.month, withDraft(props.events, draft())));
  return (
    <div ref={root} class="interspan-month" role="group" aria-label={props.label} data-dragging={flag(!!draft())} onPointerDown={(e) => dragMonth(e.currentTarget, e, props, setDraft)}>
      <div class="interspan-month-names" aria-hidden="true">
        <For each={monthDays()}>{(name) => <span>{name}</span>}</For>
      </div>
      <Keyed each={weeks()} by={(week) => week.days[0]!}>
        {(week) => (
          <div class="interspan-month-week" style={{ "--interspan-month-lines": Math.max(1, week().lines) }}>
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
                  <Show when={bar().event.icon}>
                    <span class="interspan-month-icon">{bar().event.icon}</span>
                  </Show>
                  <span class="interspan-month-words">
                    <span class="interspan-month-title">{bar().event.title}</span>
                    <Show when={bar().event.detail}>
                      <span class="interspan-month-detail">{bar().event.detail}</span>
                    </Show>
                  </span>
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
          </div>
        )}
      </Keyed>
    </div>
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
