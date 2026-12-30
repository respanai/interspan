import { createSignal, createUniqueId, onCleanup, onMount } from "solid-js";
import { Keyed } from "./keyed";
import { CopyButton } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";
import { readingKey } from "./tab-stops";
import { CodeLines, codeStyle } from "./code";
import { codeText, type HighlightedCode } from "./code-types";

/** One way of writing the code. `code` is a string, or colored by `highlight` from @interspan/solid/highlight. */
export type CodeGroupItem = { name: string; code: string | HighlightedCode };

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};
const KEY = "interspan-code-group:";
const EVENT = "interspan-code-group";

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

/** A choice kept in the browser and shared by every group with the same key, on this page and the next. Read once
 * mounted, so the server and the first paint agree. */
function createChoice(syncKey: () => string | undefined) {
  const [stored, setStored] = createSignal<string | null>(null);
  onMount(() => {
    const changed = () => {
      const key = syncKey();
      setStored(key ? read(KEY + key) : null);
    };
    changed();
    window.addEventListener("storage", changed);
    window.addEventListener(EVENT, changed);
    onCleanup(() => {
      window.removeEventListener("storage", changed);
      window.removeEventListener(EVENT, changed);
    });
  });
  const choose = (name: string) => {
    const key = syncKey();
    if (!key) return;
    try {
      localStorage.setItem(KEY + key, name);
    } catch {
      // Storage refused (a private window): the choice holds for this group only.
    }
    window.dispatchEvent(new Event(EVENT));
  };
  return [stored, choose] as const;
}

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
  const id = createUniqueId();
  const [stored, store] = createChoice(() => props.syncKey);
  const [local, setLocal] = createSignal(0);
  const open = () => {
    const storedAt = props.items.findIndex((item) => item.name === stored());
    return storedAt >= 0 ? storedAt : local();
  };
  const choose = (i: number) => {
    setLocal(i);
    const name = props.items[i]?.name;
    if (name) store(name);
  };
  const onKeyDown = (e: KeyboardEvent & { currentTarget: HTMLDivElement }) => {
    const move = MOVE[readingKey(e)];
    if (!move) return;
    e.preventDefault();
    const next = move(open(), props.items.length);
    choose(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };
  const code = () => props.items[open()]?.code ?? "";
  return (
    <div class="interspan-code-block interspan-code-group" style={codeStyle(code())}>
      <div class="interspan-code-group-list" role="tablist" aria-label={props.label} onKeyDown={onKeyDown}>
        <Keyed each={props.items} by={(tab) => tab.name}>
          {(tab, i) => (
            <button
              type="button"
              role="tab"
              id={`${id}-tab-${i()}`}
              aria-selected={i() === open()}
              aria-controls={`${id}-panel`}
              tabIndex={i() === open() ? 0 : -1}
              onClick={() => choose(i())}
            >
              {tab().name}
            </button>
          )}
        </Keyed>
      </div>
      <pre class="interspan-scroll" data-axis="x" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${open()}`}>
        <CodeLines code={code()} />
      </pre>
      <ScrollThumb axis="x" />
      <CopyButton text={codeText(code())} />
    </div>
  );
}
