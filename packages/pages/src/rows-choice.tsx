"use client";
import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { flag } from "./flag";
import { Badge, type BadgeTone } from "./badge";
import { Avatar } from "./avatar";
import type { AvatarDecoration } from "./decoration-art";
import { BrandMark, type BrandName } from "./brand-mark";
import { PartCard } from "./tooltip";

type RowLine = {
  /** Where it came from, by its mark at the start of the row: a channel, a network. Rows without one keep the room. */
  brand?: BrandName;
  /** A person instead of a brand, with a fallback when no photo is available, and what they earned and wear. */
  avatar?: {
    name: string;
    src?: string;
    decoration?: AvatarDecoration;
    /** More on them, in a HoverCard over the picture and the title. */
    preview?: ReactNode;
  };
  title: string;
  /** A second line under the title: a handle, a place, a short status. */
  description?: string;
  /** @deprecated Use `description`. */
  detail?: string;
  /** What ends the line: a count or a word, quiet and in tabular figures. */
  trail?: string | number;
  /** A state beside the trail, in its meaning's color. */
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

/** Where a person's card opens in a row. */
const PERSON = ".interspan-rows-brand, .interspan-rows-title";

/** As much of a cut title as still tells one row from the next. */
const READABLE = 320;

/** One list reads as one rhythm: when any row can't hold its words and its end on one line, every row puts its end
 * under its words. Measured from the words' full widths, so the answer never depends on the layout it sets. */
function useStacked(list: RefObject<HTMLUListElement | null>) {
  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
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
    return () => {
      observer.disconnect();
      observed.disconnect();
    };
  }, [list]);
}

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowDown: (at, count) => Math.min(at + 1, count - 1),
  ArrowUp: (at) => Math.max(at - 1, 0),
  Home: () => 0,
  End: (_, count) => count - 1,
};

export function ChoiceRows(props: ChoiceRowsProps) {
  const list = useRef<HTMLUListElement>(null);
  useStacked(list);
  const chosen = props.items.findIndex((item) => item.value === props.value);
  const hasBrands = props.items.some((item) => item.brand || item.avatar);
  // The chosen row stays in view, however it was chosen: a press, the keys, or the page.
  useEffect(() => {
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [props.value]);
  const choose = (value: string) => (props.onChange ?? props.onValueChange)?.(value);
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const move = MOVE[e.key];
    // A person's card is drawn elsewhere on the page, and its keys and presses are its own.
    if (!e.currentTarget.contains(e.target as Node)) return;
    if (!move || !props.items.length) return;
    e.preventDefault();
    const next = move(chosen === -1 ? 0 : chosen, props.items.length);
    const item = props.items[next];
    if (!item) return;
    if (item.value !== props.value) choose(item.value);
    list.current?.querySelectorAll<HTMLElement>('[role="option"]')[next]?.focus();
  };
  return (
    <ul ref={list} className="interspan-rows" data-choose="" data-compact={flag(props.compact)} role="listbox" aria-label={props.label} onKeyDown={onKeyDown}>
      {props.items.map((item, i) => {
        const isChosen = i === chosen;
        return (
          <li
            key={item.value}
            role="option"
            aria-selected={isChosen}
            // One stop for the whole list: the chosen row, or the first when none is.
            tabIndex={isChosen || (chosen === -1 && i === 0) ? 0 : -1}
            onClick={(e) => e.currentTarget.contains(e.target as Node) && item.value !== props.value && choose(item.value)}
          >
            <Line item={item} hasBrands={hasBrands} />
            {item.avatar?.preview ? <PartCard over={PERSON}>{item.avatar.preview}</PartCard> : null}
          </li>
        );
      })}
    </ul>
  );
}

function Line(props: { item: RowLine; hasBrands: boolean }) {
  const { item } = props;
  const description = item.description ?? item.detail;
  return (
    <>
      {props.hasBrands ? <span className="interspan-rows-brand">{item.avatar ? <Avatar {...item.avatar} /> : item.brand ? <BrandMark name={item.brand} /> : null}</span> : null}
      <span className="interspan-rows-body">
        <span className="interspan-rows-text">
          <span className="interspan-rows-title">{item.title}</span>
          {description ? <span className="interspan-rows-detail">{description}</span> : null}
        </span>
        {item.trail === undefined && !item.badge ? null : (
          <span className="interspan-rows-end">
            {item.trail === undefined ? null : (
              <span className="interspan-rows-trail">{typeof item.trail === "number" ? item.trail.toLocaleString("en-US") : item.trail}</span>
            )}
            {item.badge ? <Badge tone={item.badge.tone}>{item.badge.label}</Badge> : null}
          </span>
        )}
      </span>
    </>
  );
}

/** Rows that each open something on a press, a dialog or a panel, and choose nothing: one button per row. */
export function OpenRows(props: OpenRowsProps) {
  const list = useRef<HTMLUListElement>(null);
  useStacked(list);
  const hasBrands = props.items.some((item) => item.brand || item.avatar);
  return (
    <ul ref={list} className="interspan-rows" data-open="" data-compact={flag(props.compact)} aria-label={props.label}>
      {props.items.map((item) => (
        <li key={item.id}>
          <button type="button" aria-current={props.current === item.id ? "true" : undefined} onClick={item.onOpen}>
            <Line item={item} hasBrands={hasBrands} />
          </button>
          {item.avatar?.preview ? <PartCard over={PERSON} focus="button">{item.avatar.preview}</PartCard> : null}
        </li>
      ))}
    </ul>
  );
}
