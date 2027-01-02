import { createEffect, createSignal, For, on, onCleanup, onMount, Show, type Accessor, type JSX } from "solid-js";
import { drawnFrom, endless, type EndlessRows } from "./endless";
import { flag } from "./flag";
import { Keyed } from "./keyed";
import { dragMonth, fitWeek, holdMonth, isChosen, isOver, isPhone, LEAST_ROOM, monthDay, monthDayAt, monthDays, monthEventName, monthNumber, monthRoom, monthWeeks, moveMonthKey, watchPhone, WEEKS, weeksFrom, withDraft, yearMonths, yearOfRow, YEARS_ROWS, type MonthCalendarProps, type MonthDraft, type MonthEvent, type MonthWeek, type YearCalendarProps } from "./month";
import { Popover } from "./popover";
import { say } from "./words";

/**
 * A month as a page: what happens on each day, written out in the day, and what runs over several days as one bar across them.
 * Every month is six weeks of one height, so nothing moves from one month to the next. In an AppFrame with `fit` they share the
 * height of the window. What a day has no room for is behind its "+3".
 * On a phone, with `onMonth`, the weeks scroll on without an end instead.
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
  const events = () => withDraft(props.events, draft());
  const fitted = (week: MonthWeek<JSX.Element>) => ({ days: week.days, ...fitWeek(week, room(), draft()?.id ?? props.selected) });
  const weekOf = (week: Accessor<ReturnType<typeof fitted>>) => (
    <div class="interspan-month-week" data-words={week().words} style={{ "--interspan-month-lines": Math.max(1, week().lines), "--interspan-month-words": week().words }}>
      <For each={week().days}>
        {(day, i) => (
          <div class="interspan-month-day" style={{ "grid-column": i() + 1 }} data-day={day} data-chosen={flag(isChosen(draft(), day))} data-outside={flag(!day.startsWith(props.month))} data-today={flag(day === props.today)}>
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
  );
  return (
    <div ref={root} class="interspan-month" role="group" aria-label={props.label} data-dragging={flag(!!draft())} data-phone={flag(isOnPhone())} onPointerDown={(e) => dragMonth(e.currentTarget, e, props, setDraft)}>
      <div class="interspan-month-names" aria-hidden="true">
        <For each={monthDays(isOnPhone())}>{(name) => <span>{name}</span>}</For>
      </div>
      <Show
        when={isOnPhone() && props.onMonth}
        fallback={
          <Keyed each={monthWeeks(props.month, events()).map((week, place) => ({ place, ...fitted(week) }))} by={(week) => String(week.place)}>
            {weekOf}
          </Keyed>
        }
      >
        <Endless rows={WEEKS} name={props.month} returns={props.returns} onSee={(month) => props.onMonth?.(month)} each={(from, count) => weeksFrom(from, count, events()).map(fitted)}>
          {weekOf}
        </Endless>
      </Show>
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

/** Rows that scroll on without an end, of which those near the view are drawn. */
function Endless<T>(props: { rows: EndlessRows; name: string; returns?: number; onSee: (name: string) => void; each: (from: number, count: number) => T[]; children: (row: Accessor<T>) => JSX.Element }) {
  let list!: HTMLDivElement;
  const [from, setFrom] = createSignal(drawnFrom(props.rows, props.rows.row(props.name)));
  onMount(() => {
    const moves = endless(list, props.rows, props.name, { draw: setFrom, see: (name) => props.onSee(name) });
    createEffect(on([() => props.name, () => props.returns], ([name, returns], was) => (was && was[1] !== returns ? moves.go(name) : moves.show(name))));
    onCleanup(moves.drop);
  });
  return (
    <div ref={list} class="interspan-endless">
      <div style={{ "--interspan-endless-size": props.rows.size }}>
        <Keyed each={props.each(from(), props.rows.drawn).map((row, i) => ({ at: from() + i, row }))} by={(one) => String(one.at)}>
          {(one) => (
            <div class="interspan-endless-row" style={{ "--interspan-endless-at": one().at }}>
              {props.children(() => one().row)}
            </div>
          )}
        </Keyed>
      </div>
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

/** A year in twelve small months, with the days that hold something marked. A press opens the month, in a MonthCalendar. With `onYear` the years scroll on without an end. */
export function YearCalendar(props: YearCalendarProps<JSX.Element>) {
  const months = (year: Accessor<string>, label: Accessor<string>) => (
    <div class="interspan-year" role="group" aria-label={label()}>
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
    <Show when={props.onYear} fallback={months(() => props.year, () => props.label)}>
      <div class="interspan-years" role="group" aria-label={props.label}>
        <Endless rows={YEARS_ROWS} name={props.year} returns={props.returns} onSee={(year) => props.onYear?.(year)} each={(from, count) => Array.from({ length: count }, (_, i) => yearOfRow(from + i))}>
          {(year) => (
            <>
              <h2 class="interspan-year-heading" data-lead="">
                {year()}
              </h2>
              {months(year, year)}
            </>
          )}
        </Endless>
      </div>
    </Show>
  );
}
