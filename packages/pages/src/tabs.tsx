"use client";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export type TabItem = { name: string; content: ReactNode };

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/** Views of one thing, one open at a time. Arrow keys, Home and End move between the names. */
export function Tabs(props: { label: string; tabs: TabItem[] }) {
  const id = useId();
  const [open, setOpen] = useState(0);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = MOVE[e.key];
    if (!move) return;
    e.preventDefault();
    const next = move(open, props.tabs.length);
    setOpen(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };
  return (
    <div className="interspan-tabs">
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
            onClick={() => setOpen(i)}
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
