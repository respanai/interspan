"use client";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export type Tab = { name: string; content: ReactNode };

/** Views of one thing, one open at a time. Arrow keys move between the names. */
export function Tabs(props: { label: string; tabs: Tab[] }) {
  const id = useId();
  const [open, setOpen] = useState(0);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (open + step + props.tabs.length) % props.tabs.length;
    setOpen(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };
  return (
    <div className="paper-tabs">
      <div className="paper-tabs-list" role="tablist" aria-label={props.label} onKeyDown={onKeyDown}>
        {props.tabs.map((t, i) => (
          <button
            key={i}
            className="paper-tab"
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === open}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === open ? 0 : -1}
            onClick={() => setOpen(i)}
          >
            {t.name}
          </button>
        ))}
      </div>
      {props.tabs.map((t, i) => (
        <div key={i} className="paper-tab-panel" role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={i !== open}>
          {t.content}
        </div>
      ))}
    </div>
  );
}
