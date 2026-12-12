"use client";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export type TabItem = { name: string; content: ReactNode };

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/**
 * Views of one thing, one open at a time. Arrow keys, Home and End move between the names.
 * line: names over a hairline, the open one underlined. For parts of a page.
 * switch: names alone, the open one in ink. For views of one thing, such as a preview and its code.
 */
export function Tabs(props: { label: string; variant: "line" | "switch"; tabs: TabItem[] }) {
  const id = useId();
  const [open, setOpen] = useState(0);
  // Panels arrive only once someone switches: nothing moves when the page loads.
  const [hasSwitched, setHasSwitched] = useState(false);
  const choose = (i: number) => {
    setOpen(i);
    setHasSwitched(true);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = MOVE[e.key];
    if (!move) return;
    e.preventDefault();
    const next = move(open, props.tabs.length);
    choose(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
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
        <div key={tab.name} className="interspan-tab-panel" role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={i !== open}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}
