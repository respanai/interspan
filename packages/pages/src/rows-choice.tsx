"use client";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { Badge, type BadgeTone } from "./badge";

type RowLine = {
  title: string;
  /** A second line under the title: a handle, a place, a short status. */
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
  items: RowChoice[];
  /** The chosen row's value. */
  value: string;
  onValueChange: (value: string) => void;
};

export type OpenRowsProps = {
  /** Read out for the list. */
  label: string;
  items: RowOpen[];
};

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowDown: (at, count) => Math.min(at + 1, count - 1),
  ArrowUp: (at) => Math.max(at - 1, 0),
  Home: () => 0,
  End: (_, count) => count - 1,
};

export function ChoiceRows(props: ChoiceRowsProps) {
  const list = useRef<HTMLUListElement>(null);
  const chosen = props.items.findIndex((item) => item.value === props.value);
  // The chosen row stays in view, however it was chosen: a press, the keys, or the page.
  useEffect(() => {
    list.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [props.value]);
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const move = MOVE[e.key];
    if (!move || !props.items.length) return;
    e.preventDefault();
    const next = move(chosen === -1 ? 0 : chosen, props.items.length);
    const item = props.items[next];
    if (!item) return;
    if (item.value !== props.value) props.onValueChange(item.value);
    list.current?.querySelectorAll<HTMLElement>('[role="option"]')[next]?.focus();
  };
  return (
    <ul ref={list} className="interspan-rows" data-choose="" role="listbox" aria-label={props.label} onKeyDown={onKeyDown}>
      {props.items.map((item, i) => {
        const isChosen = i === chosen;
        return (
          <li
            key={item.value}
            role="option"
            aria-selected={isChosen}
            // One stop for the whole list: the chosen row, or the first when none is.
            tabIndex={isChosen || (chosen === -1 && i === 0) ? 0 : -1}
            onClick={() => item.value !== props.value && props.onValueChange(item.value)}
          >
            <Line item={item} />
          </li>
        );
      })}
    </ul>
  );
}

function Line(props: { item: RowLine }) {
  const { item } = props;
  return (
    <>
      <span className="interspan-rows-text">
        <span className="interspan-rows-title">{item.title}</span>
        {item.detail ? <span className="interspan-rows-detail">{item.detail}</span> : null}
      </span>
      {item.trail === undefined ? null : (
        <span className="interspan-rows-trail">{typeof item.trail === "number" ? item.trail.toLocaleString("en-US") : item.trail}</span>
      )}
      {item.badge ? <Badge tone={item.badge.tone}>{item.badge.label}</Badge> : null}
    </>
  );
}

/** Rows that each open something on a press, a dialog or a panel, and choose nothing: one button per row. */
export function OpenRows(props: OpenRowsProps) {
  return (
    <ul className="interspan-rows" data-open="" aria-label={props.label}>
      {props.items.map((item) => (
        <li key={item.id}>
          <button type="button" onClick={item.onOpen}>
            <Line item={item} />
          </button>
        </li>
      ))}
    </ul>
  );
}
