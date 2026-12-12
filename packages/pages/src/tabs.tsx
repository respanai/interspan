"use client";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export type TabItem = { name: string; content: ReactNode };

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/** Which tab is open, by its name. Leave both out and the first tab opens; give `value` and `onValueChange` to hold it yourself. */
type TabsState =
  | { value?: undefined; defaultValue?: string; onValueChange?: (name: string) => void }
  | { value: string; defaultValue?: undefined; onValueChange: (name: string) => void };

/**
 * Views of one thing, one open at a time. Arrow keys, Home and End move between the names.
 * line: names over a hairline, the open one underlined. For parts of a page.
 * switch: names alone, the open one in ink. For views of one thing, such as a preview and its code.
 * Tabs are told apart by name, so names must differ. The open panel takes focus with Tab, so its content can scroll from the keyboard.
 */
export function Tabs(props: { label: string; variant: "line" | "switch"; tabs: TabItem[] } & TabsState) {
  const id = useId();
  const [ownValue, setOwnValue] = useState(props.defaultValue ?? props.tabs[0]?.name);
  const value = props.value ?? ownValue;
  const found = props.tabs.findIndex((tab) => tab.name === value);
  const open = found === -1 ? 0 : found;
  // Panels arrive only once someone switches: nothing moves when the page loads.
  const [hasSwitched, setHasSwitched] = useState(false);
  const choose = (i: number) => {
    const name = props.tabs[i]?.name;
    if (name === undefined) return;
    if (props.value === undefined) setOwnValue(name);
    if (name !== value) props.onValueChange?.(name);
    setHasSwitched(true);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = MOVE[e.key];
    if (!move) return;
    e.preventDefault();
    const next = move(open, props.tabs.length);
    choose(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')[next]?.focus();
  };
  return (
    <div className="interspan-tabs" data-variant={props.variant} data-switched={hasSwitched ? "" : undefined}>
      <div className="interspan-tabs-list" role="tablist" aria-label={props.label} onKeyDown={onKeyDown}>
        {props.tabs.map((tab, i) => (
          <button
            key={tab.name}
            className="interspan-tab"
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === open}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === open ? 0 : -1}
            onClick={() => choose(i)}
          >
            {tab.name}
          </button>
        ))}
      </div>
      {props.tabs.map((tab, i) => (
        <div
          key={tab.name}
          className="interspan-tab-panel"
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          tabIndex={0}
          hidden={i !== open}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
