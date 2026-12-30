import { createEffect, on, onCleanup, onMount, Show } from "solid-js";
import { Keyed } from "./keyed";
import { flag } from "./flag";
import { Badge, type BadgeTone, type StatusTone } from "./badge";
import { Avatar } from "./avatar";
import { BrandMark, type BrandName } from "./brand-mark";

type RowLine = {
  /** Where it came from, by its mark at the start of the row: a channel, a network. Rows without one keep the room. */
  brand?: BrandName;
  /** A person instead of a brand, with a fallback when no photo is available. */
  avatar?: { name: string; src?: string };
  title: string;
  /** How it stands, as a small tag before the title: Working, Offline. The tags of a list share a column, so its titles
   * start on one edge. */
  status?: { tone: StatusTone; label: string };
  /** A second line under the title: a handle, a place, a short status. */
  description?: string;
  /** @deprecated Use `description`. */
  detail?: string;
  /** What ends the line: a count or a word, quiet and in tabular figures. */
  trail?: string | number;
  /** A tag at the end of the line: Unread, a mark. For how a thing stands use `status`. */
  badge?: { tone: BadgeTone; label: string };
};

export type RowChoice = RowLine & { value: string };

/** A row that opens something in place when pressed: a dialog, a panel. `id` keeps it apart from the others. */
export type RowOpen = RowLine & { id: string; onOpen: () => void };

export type ChoiceRowsProps = {
  /** Read out for the list. */
  label: string;
  /** Keep the status beside the title when only the second line is too long. */
  compact?: boolean;
  /** What it holds, in order. */
  items: RowChoice[];
  /** The chosen row's value. */
  value: string;
} & (
  | {
    /** Runs with the new value. */
    onChange: (value: string) => void;
    onValueChange?: never;
  }
  | {
    onChange?: never;
    /** @deprecated Use `onChange`. */
    onValueChange: (value: string) => void;
  }
);

export type OpenRowsProps = {
  /** Read out for the list. */
  label: string;
  /** Keep the status beside the title when only the second line is too long. */
  compact?: boolean;
  /** Id of the item currently shown in the adjacent panel or dialog. */
  current?: string;
  /** What it holds, in order. */
  items: RowOpen[];
};

/** As much of a cut title as still tells one row from the next. */
const READABLE = 320;

/** One list reads as one rhythm: when any row can't hold its words and its end on one line, every row puts its end
 * under its words. Measured from the words' full widths, so the answer never depends on the layout it sets. */
function stacked(list: () => HTMLUListElement) {
  onMount(() => {
    const ul = list();
    // Flexed text can occupy the whole row once stacked. Measure the text itself so widening
    // the list or changing the detail allows the end to return to the title line.
    const range = document.createRange();
    const width = (el: Element) => {
      range.selectNodeContents(el);
      return range.getBoundingClientRect().width;
    };
    const measure = () => {
      const wordsSelector = ul.hasAttribute("data-compact") ? ".interspan-rows-title" : ".interspan-rows-title, .interspan-rows-detail";
      const needs = Array.from(ul.querySelectorAll<HTMLElement>(".interspan-rows-body")).some((body) => {
        const end = body.querySelector<HTMLElement>(".interspan-rows-end");
        if (!end) return false;
        const words = Math.max(...Array.from(body.querySelectorAll(wordsSelector), width));
        const gap = parseFloat(getComputedStyle(body).columnGap) || 0;
        const line = body.getBoundingClientRect().width + 0.5;
        const room = line - gap - end.getBoundingClientRect().width;
        // Words longer than the whole line are cut either way, so with room to read they never move every row's end.
        return words > room && !(words > line && room >= READABLE);
      });
      ul.toggleAttribute("data-stacked", needs);
      // A stacked row's mark stays centered on its words, not on the words and the end under them.
      for (const body of Array.from(ul.querySelectorAll<HTMLElement>(".interspan-rows-body"))) {
        const text = body.querySelector<HTMLElement>(".interspan-rows-text");
        if (needs && text) body.parentElement?.style.setProperty("--interspan-rows-words", `${text.offsetHeight}px`);
        else body.parentElement?.style.removeProperty("--interspan-rows-words");
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ul);
    const observed = new MutationObserver(measure);
    observed.observe(ul, { subtree: true, childList: true, characterData: true, attributeFilter: ["data-compact"] });
    document.fonts?.ready.then(measure);
    onCleanup(() => {
      observer.disconnect();
      observed.disconnect();
    });
  });
}

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowDown: (at, count) => Math.min(at + 1, count - 1),
  ArrowUp: (at) => Math.max(at - 1, 0),
  Home: () => 0,
  End: (_, count) => count - 1,
};

export function ChoiceRows(props: ChoiceRowsProps) {
  let list!: HTMLUListElement;
  stacked(() => list);
  const chosen = () => props.items.findIndex((item) => item.value === props.value);
  const hasBrands = () => props.items.some((item) => item.brand || item.avatar);
  const hasStatus = () => props.items.some((item) => item.status);
  // The chosen row stays in view, however it was chosen: a press, the keys, or the page.
  createEffect(
    on(
      () => props.value,
      () => list.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }),
    ),
  );
  const choose = (value: string) => (props.onChange ?? props.onValueChange)?.(value);
  const onKeyDown = (e: KeyboardEvent) => {
    const move = MOVE[e.key];
    if (!move || !props.items.length) return;
    e.preventDefault();
    const next = move(chosen() === -1 ? 0 : chosen(), props.items.length);
    const item = props.items[next];
    if (!item) return;
    if (item.value !== props.value) choose(item.value);
    list.querySelectorAll<HTMLElement>('[role="option"]')[next]?.focus();
  };
  return (
    <ul ref={list} class="interspan-rows" data-choose="" data-compact={flag(props.compact)} data-status={flag(hasStatus())} role="listbox" aria-label={props.label} onKeyDown={onKeyDown}>
      <Keyed each={props.items} by={(item) => item.value}>
        {(item, i) => (
          <li
            role="option"
            aria-selected={i() === chosen()}
            // One stop for the whole list: the chosen row, or the first when none is.
            tabIndex={i() === chosen() || (chosen() === -1 && i() === 0) ? 0 : -1}
            onClick={() => item().value !== props.value && choose(item().value)}
          >
            <Line item={item()} hasBrands={hasBrands()} hasStatus={hasStatus()} />
          </li>
        )}
      </Keyed>
    </ul>
  );
}

function Line(props: { item: RowLine; hasBrands: boolean; hasStatus: boolean }) {
  return (
    <>
      <Show when={props.hasBrands}>
        <span class="interspan-rows-brand">
          <Show when={props.item.avatar} fallback={<Show when={props.item.brand}>{(brand) => <BrandMark name={brand()} />}</Show>}>
            {(person) => <Avatar {...person()} />}
          </Show>
        </span>
      </Show>
      <span class="interspan-rows-body">
        <span class="interspan-rows-text">
          <span class="interspan-rows-title">{props.item.title}</span>
          <Show when={props.item.description ?? props.item.detail}>
            <span class="interspan-rows-detail">{props.item.description ?? props.item.detail}</span>
          </Show>
        </span>
        <Show when={props.item.trail !== undefined || props.item.badge}>
          <span class="interspan-rows-end">
            <Show when={props.item.trail !== undefined}>
              <span class="interspan-rows-trail">{typeof props.item.trail === "number" ? props.item.trail.toLocaleString("en-US") : props.item.trail}</span>
            </Show>
            <Show when={props.item.badge}>{(badge) => <Badge tone={badge().tone}>{badge().label}</Badge>}</Show>
          </span>
        </Show>
      </span>
      {/* After the title, so a reader hears the name first. It stands before it. */}
      <Show when={props.hasStatus}>
        <span class="interspan-rows-status">
          <Show when={props.item.status}>{(status) => <Badge tone={status().tone}>{status().label}</Badge>}</Show>
        </span>
      </Show>
    </>
  );
}

/** Rows that each open something on a press, a dialog or a panel, and choose nothing: one button per row. */
export function OpenRows(props: OpenRowsProps) {
  let list!: HTMLUListElement;
  stacked(() => list);
  const hasBrands = () => props.items.some((item) => item.brand || item.avatar);
  const hasStatus = () => props.items.some((item) => item.status);
  return (
    <ul ref={list} class="interspan-rows" data-open="" data-compact={flag(props.compact)} data-status={flag(hasStatus())} aria-label={props.label}>
      <Keyed each={props.items} by={(item) => item.id}>
        {(item) => (
          <li>
            <button type="button" aria-current={props.current === item().id ? "true" : undefined} onClick={() => item().onOpen()}>
              <Line item={item()} hasBrands={hasBrands()} hasStatus={hasStatus()} />
            </button>
          </li>
        )}
      </Keyed>
    </ul>
  );
}
