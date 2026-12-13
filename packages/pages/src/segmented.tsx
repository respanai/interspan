"use client";
import { useRef, type KeyboardEvent } from "react";
import { Kbd } from "./kbd";

/** keys: the tool's shortcut, shown as a cap after the words inside the segment ("A", "I"). */
export type SegmentedOption = { value: string; label: string; keys?: string };

/**
 * Two to five modes of one tool, side by side, one chosen: Select or Draw, Track or Note. The chosen one is filled, the
 * others are words; every segment keeps its width whichever is chosen, so the row never moves. Arrow keys move the choice.
 * A choice among things to filter or show is a Picker; this is for a tool's mode, always in view.
 */
export function Segmented(props: {
  label: string;
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  /** Shown, not pressable: while the choice cannot change, such as during a request. */
  disabled?: boolean;
}) {
  const row = useRef<HTMLDivElement>(null);
  const move = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = props.options.length;
    const next = props.options[(i + step + n) % n];
    if (!next) return;
    props.onChange(next.value);
    row.current?.querySelectorAll<HTMLButtonElement>("button")[(i + step + n) % n]?.focus();
  };
  return (
    <div ref={row} className="interspan-segmented" role="radiogroup" aria-label={props.label}>
      {props.options.map((o, i) => {
        const isChosen = o.value === props.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={isChosen}
            tabIndex={isChosen ? 0 : -1}
            disabled={props.disabled}
            onClick={() => props.onChange(o.value)}
            onKeyDown={(e) => move(e, i)}
          >
            {o.label}
            {o.keys ? <Kbd>{o.keys}</Kbd> : null}
          </button>
        );
      })}
    </div>
  );
}
