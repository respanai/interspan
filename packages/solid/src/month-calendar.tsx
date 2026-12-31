import { createMemo, For, Show, type JSX } from "solid-js";
import { flag } from "./flag";
import { Keyed } from "./keyed";
import { monthDay, monthDays, monthEventName, monthWeeks, type MonthCalendarProps } from "./month";
import { say } from "./words";

/**
 * A month as a page: what happens on each day, written out in the day, and what runs over several days as one bar across them.
 * In an AppFrame with `fit` the weeks share the height of the window, and a full week grows, so nothing is ever cut to "+3".
 * What opens (an Inspector, a Dialog) and the way to another month are the page's. To pick a day, use a Field of type date.
 */
export function MonthCalendar(props: MonthCalendarProps<JSX.Element>) {
  const weeks = createMemo(() => monthWeeks(props.month, props.events));
  return (
    <div class="interspan-month" role="group" aria-label={props.label}>
      <div class="interspan-month-names" aria-hidden="true">
        <For each={monthDays()}>{(name) => <span>{name}</span>}</For>
      </div>
      <Keyed each={weeks()} by={(week) => week.days[0]!}>
        {(week) => (
          <div class="interspan-month-week" style={{ "--interspan-month-lines": Math.max(1, week().lines) }}>
            <For each={week().days}>
              {(day, i) => (
                <div class="interspan-month-day" style={{ "grid-column": i() + 1 }} data-outside={flag(!day.startsWith(props.month))} data-today={flag(day === props.today)}>
                  <Show when={props.onAdd}>
                    <button type="button" aria-label={say("Add on {date}", { date: monthDay(day) })} onClick={() => props.onAdd?.(day)} />
                  </Show>
                  <time dateTime={day} aria-current={day === props.today ? "date" : undefined}>
                    {Number(day.slice(8))}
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
                  data-tone={bar().event.tone ?? "neutral"}
                  data-long={flag(bar().end - bar().start > 1)}
                  data-before={flag(bar().before)}
                  data-after={flag(bar().after)}
                  aria-label={monthEventName(bar().event)}
                  aria-current={bar().event.id === props.selected ? "true" : undefined}
                  onClick={() => props.onOpen(bar().event.id)}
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
                </button>
              )}
            </Keyed>
          </div>
        )}
      </Keyed>
    </div>
  );
}
