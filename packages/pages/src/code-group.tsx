"use client";
import { useId, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { CopyButton } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";
import { readingKey } from "./tab-stops";
import { CodeLines, codeStyle } from "./code";
import { codeText, type HighlightedCode } from "./code-types";
import { keysOf } from "./keys";

/** One way of writing the code. `code` is a string, or colored by `highlight` from interspan/highlight. */
export type CodeGroupItem = { name: string; code: string | HighlightedCode };

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};
const KEY = "interspan-code-group:";
const EVENT = "interspan-code-group";

/** A choice kept in the browser and shared by every group with the same key, on this page and the next. */
function useChoice(syncKey: string | undefined) {
  const stored = useSyncExternalStore(
    (changed) => {
      window.addEventListener("storage", changed);
      window.addEventListener(EVENT, changed);
      return () => {
        window.removeEventListener("storage", changed);
        window.removeEventListener(EVENT, changed);
      };
    },
    () => (syncKey ? read(KEY + syncKey) : null),
    () => null,
  );
  const choose = (name: string) => {
    if (!syncKey) return;
    try {
      localStorage.setItem(KEY + syncKey, name);
    } catch {
      // Storage refused (a private window): the choice holds for this group only.
    }
    window.dispatchEvent(new Event(EVENT));
  };
  return [stored, choose] as const;
}

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

/**
 * One piece of code written several ways, such as an install line for npm, pnpm and bun. The names sit on the wash
 * above the code, and Copy copies the one in view. Groups with the same `syncKey` show the same choice, and keep it.
 */
export function CodeGroup(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What it holds, in order. */
  items: CodeGroupItem[];
  /** Groups with the same key show the same choice, and keep it. */
  syncKey?: string;
}) {
  const keys = keysOf(props.items.map((item) => item.name));
  const id = useId();
  const [stored, store] = useChoice(props.syncKey);
  const [local, setLocal] = useState(0);
  const storedAt = props.items.findIndex((item) => item.name === stored);
  const open = storedAt >= 0 ? storedAt : local;
  const choose = (i: number) => {
    setLocal(i);
    const name = props.items[i]?.name;
    if (name) store(name);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = MOVE[readingKey(e)];
    if (!move) return;
    e.preventDefault();
    const next = move(open, props.items.length);
    choose(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };
  const code = props.items[open]?.code ?? "";
  return (
    <div className="interspan-code-block interspan-code-group" style={codeStyle(code)}>
      <div className="interspan-code-group-list" role="tablist" aria-label={props.label} onKeyDown={onKeyDown}>
        {props.items.map((tab, i) => (
          <button
            key={keys[i]}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === open}
            aria-controls={`${id}-panel`}
            tabIndex={i === open ? 0 : -1}
            onClick={() => choose(i)}
          >
            {tab.name}
          </button>
        ))}
      </div>
      <pre className="interspan-scroll" data-axis="x" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${open}`}>
        <CodeLines code={code} />
      </pre>
      <ScrollThumb axis="x" />
      <CopyButton text={codeText(code)} />
    </div>
  );
}
