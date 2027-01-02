import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, type Accessor, type JSX } from "solid-js";
import { flag } from "./flag";
import { Keyed } from "./keyed";
import { besideMonth, besideYear, centerPage, dragMonth, fitWeek, holdMonth, isChosen, isOver, isPhone, LEAST_ROOM, monthDay, monthDayAt, monthDays, monthEventName, monthNumber, monthRoom, monthWeeks, moveMonthKey, turnPages, watchPhone, withDraft, yearMonths, type MonthCalendarProps, type MonthDraft, type MonthEvent, type YearCalendarProps } from "./month";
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
    onCleanup(holdMonth(root));
  });
  const isOnPhone = onPhone();
  const onDay = (): ((day: string, last?: string) => void) | undefined => (isOnPhone() ? props.onDay : undefined);
  const weeksOf = (month: string) => monthWeeks(month, withDraft(props.events, draft())).map((week, place) => ({ place, days: week.days, ...fitWeek(week, room(), draft()?.id ?? props.selected) }));
  return (
    <div ref={root} class="interspan-month" role="group" aria-label={props.label} data-dragging={flag(!!draft())} data-phone={flag(isOnPhone())} onPointerDown={(e) => dragMonth(e.currentTarget, e, props, setDraft)}>
      <div class="interspan-month-names" aria-hidden="true">
        <For each={monthDays(isOnPhone())}>{(name) => <span>{name}</span>}</For>
      </div>
      <Pages page={props.month} beside={props.onMonth && isOnPhone() ? besideMonth : undefined} onTurn={props.onMonth}>
        {(shown) => (
          <Keyed each={weeksOf(shown())} by={(week) => String(week.place)}>
            {(week) => (
              <div class="interspan-month-week" data-words={week().words} style={{ "--interspan-month-lines": Math.max(1, week().lines), "--interspan-month-words": week().words }}>
                <For each={week().days}>
                  {(day, i) => (
                    <div class="interspan-month-day" style={{ "grid-column": i() + 1 }} data-day={day} data-chosen={flag(isChosen(draft(), day))} data-outside={flag(!day.startsWith(shown()))} data-today={flag(day === props.today)}>
                      <Show when={onDay() ?? props.onAdd}>
                        <button type="button" aria-label={onDay() ? monthDay(day) : say("Add on {date}", { date: monthDay(day) })} onClick={() => (onDay() ?? props.onAdd)?.(day, day)} />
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
                      data-held={flag(bar().event.id === draft()?.id)}
                      aria-label={monthEventName(bar().event)}
                      aria-current={bar().event.id === props.selected ? "true" : undefined}
                      aria-keyshortcuts={props.onMove && bar().event.drag ? "Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown" : undefined}
                      onClick={(e) => {
                        // A key or a screen reader presses the event itself.
                        const open = e.detail ? onDay() : undefined;
                        const day = open && monthDayAt(e.currentTarget.parentElement ?? e.currentTarget, e.clientX, e.clientY);
                        if (day) open?.(day);
                        else props.onOpen(bar().event.id);
                      }}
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
                      <Show when={!onDay()} fallback={<span>{`+${more().count}`}</span>}>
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
                      </Show>
                    </div>
                  )}
                </Keyed>
              </div>
            )}
          </Keyed>
        )}
      </Pages>
    </div>
  );
}

function onPhone() {
  const [is, setIs] = createSignal(false);
  onMount(() => {
    const read = () => setIs(isPhone());
    read();
    onCleanup(watchPhone(read));
  });
  return is;
}

/** One page, or with `beside` the one before and after it too, to be turned by a finger. */
function Pages(props: { page: string; beside?: (page: string, by: number) => string; onTurn?: (page: string) => void; children: (page: Accessor<string>) => JSX.Element }) {
  const pages = createMemo(() => [-1, 0, 1].map((by) => ({ by, shown: by && props.beside ? props.beside(props.page, by) : props.page })));
  return (
    <Show when={props.beside} fallback={props.children(() => props.page)}>
      {(beside) => {
        let root!: HTMLDivElement;
        onMount(() => onCleanup(turnPages(root, (by) => props.onTurn?.(beside()(props.page, by)))));
        createEffect(
          on(
            () => props.page,
            () => centerPage(root),
          ),
        );
        return (
          <div ref={root} class="interspan-month-pages">
            <Keyed each={pages()} by={(one) => one.shown}>
              {(one) => (
                <div class="interspan-month-page" inert={one().by !== 0} aria-hidden={one().by !== 0 || undefined}>
                  {props.children(() => one().shown)}
                </div>
              )}
            </Keyed>
          </div>
        );
      }}
    </Show>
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
  const isOnPhone = onPhone();
  const isTurned = () => !!props.onYear && isOnPhone();
  const months = (year: Accessor<string>) => (
    <div class="interspan-year" role={isTurned() ? undefined : "group"} aria-label={isTurned() ? undefined : props.label}>
      <Keyed each={yearMonths(year(), props.events)} by={(one) => one.month}>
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
  return (
    <Show when={isTurned()} fallback={months(() => props.year)}>
      <div class="interspan-year-turned" role="group" aria-label={props.label}>
        <Pages page={props.year} beside={besideYear} onTurn={props.onYear}>
          {months}
        </Pages>
      </div>
    </Show>
  );
}
