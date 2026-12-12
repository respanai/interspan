"use client";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Kbd } from "./kbd";
import { copyText } from "./copy-button";

/** One thing to find. It opens a page, copies a value such as a token, or runs an action such as a mode switch. */
export type CommandItem = {
  group: string;
  title: string;
  /** What ends the line: a value, a kind. */
  trail?: string;
  /** More words that should find it, never shown. */
  keywords?: string;
} & (
  | { href: string; copy?: never; run?: never }
  | { copy: string; href?: never; run?: never }
  | { run: () => void; href?: never; copy?: never }
);

type Hit = { item: CommandItem; score: number; at: number; length: number };

/**
 * How well one item answers the query, or null. Every word of the query must appear.
 * The title's start beats a word's start, which beats the middle of a word, which beats only the hidden keywords.
 */
function match(item: CommandItem, query: string): Hit | null {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const title = item.title.toLowerCase();
  const all = `${title} ${item.trail ?? ""} ${item.keywords ?? ""}`.toLowerCase();
  if (!words.every((w) => all.includes(w))) {
    // A short slip still finds a name: "btn" finds Button. The letters come in order,
    // from the name's first letter, within twice their own length. Sentences never match this way.
    const letters = words.join("");
    if (letters.length < 2 || title[0] !== letters[0]) return null;
    let i = 0;
    let end = 0;
    for (let at = 0; at < title.length && i < letters.length; at += 1) {
      if (title[at] === letters[i]) {
        i += 1;
        end = at;
      }
    }
    return i === letters.length && end < letters.length * 2 ? { item, score: 0, at: -1, length: 0 } : null;
  }
  const first = words[0] ?? "";
  const at = title.indexOf(first);
  const startsWord = at > 0 && /[\s\-/(]/.test(title[at - 1] ?? "");
  const score = at === 0 ? 4 : startsWord ? 3 : at > 0 ? 2 : 1;
  return { item, score, at, length: at >= 0 ? first.length : 0 };
}

/** The title with what was typed set in ink, the rest soft. */
function Title(props: { hit: Hit }) {
  const { title } = props.hit.item;
  const { at, length } = props.hit;
  if (at < 0 || !length) return <>{title}</>;
  return (
    <>
      {title.slice(0, at)}
      <mark>{title.slice(at, at + length)}</mark>
      {title.slice(at + length)}
    </>
  );
}

/**
 * Search over a fixed list: a trigger in the header, then a card over the page. ⌘K, Ctrl K or / opens it.
 * Arrow keys move, Enter opens or copies, Escape closes. With nothing typed it lists the first group.
 */
/** The keys belong to the first menu on the page; any other opens from its button. */
const owners: object[] = [];

export function Command(props: { items: CommandItem[]; placeholder: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  const groups = useMemo(() => {
    const hits = query.trim()
      ? props.items.map((item) => match(item, query.trim())).filter((h): h is Hit => h !== null)
      : props.items.filter((item) => item.group === props.items[0]?.group).map((item) => ({ item, score: 0, at: -1, length: 0 }));
    const order = [...new Set(props.items.map((i) => i.group))];
    // Groups keep their order; inside a group the best answer comes first.
    return order
      .map((name) => ({ name, hits: hits.filter((h) => h.item.group === name).sort((a, b) => b.score - a.score).slice(0, 8) }))
      .filter((g) => g.hits.length);
  }, [props.items, query]);
  const flat = groups.flatMap((g) => g.hits);

  useEffect(() => {
    const me = {};
    owners.push(me);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (owners[0] !== me) return;
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      owners.splice(owners.indexOf(me), 1);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      input.current?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (hit: Hit | undefined) => {
    if (!hit) return;
    const { item } = hit;
    if (item.href !== undefined) {
      setOpen(false);
      location.assign(item.href);
      return;
    }
    if (item.run) {
      item.run();
      setOpen(false);
      return;
    }
    copyText(item.copy).then((isCopied) => {
      if (!isCopied) return;
      setCopied(item.copy);
      setTimeout(() => setCopied(null), 1200);
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (flat.length ? (a + step + flat.length) % flat.length : 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      choose(flat[active]);
    }
  };

  let index = -1;
  const row = (hit: Hit): ReactNode => {
    index += 1;
    const i = index;
    const value = hit.item.copy;
    const does = hit.item.copy !== undefined ? "Copy" : hit.item.run ? "Run" : "Open";
    return (
      <div
        key={`${hit.item.group}-${hit.item.title}`}
        id={`${id}-${i}`}
        className="interspan-command-item"
        role="option"
        aria-selected={i === active}
        onPointerMove={() => i !== active && setActive(i)}
        onClick={() => choose(hit)}
      >
        <span className="interspan-command-title">
          <Title hit={hit} />
        </span>
        {hit.item.trail ? <span className="interspan-command-trail">{hit.item.trail}</span> : null}
        <span className="interspan-command-does">{value !== undefined && copied === value ? "Copied" : does}</span>
      </div>
    );
  };

  return (
    <>
      <button className="interspan-command-trigger" type="button" onClick={() => setOpen(true)}>
        Search
        <span className="interspan-command-trigger-keys">
          <Kbd>Command</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>
      <dialog
        ref={ref}
        className="interspan-command"
        aria-label={props.placeholder}
        onClose={() => {
          setOpen(false);
          setQuery("");
        }}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
      >
        <input
          ref={input}
          className="interspan-command-input"
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={flat.length ? `${id}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={props.placeholder}
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          onKeyDown={onKeyDown}
        />
        <div ref={list} className="interspan-command-list" id={`${id}-list`} role="listbox">
          {groups.length ? (
            groups.map((g) => (
              <div key={g.name} className="interspan-command-group" role="group" aria-label={g.name}>
                <div className="interspan-command-group-name" aria-hidden="true">
                  {g.name}
                </div>
                {g.hits.map(row)}
              </div>
            ))
          ) : (
            <div className="interspan-command-empty">Nothing matches “{query.trim()}”</div>
          )}
        </div>
        <div className="interspan-command-keys" aria-hidden="true">
          <span>
            <Kbd>ArrowUp</Kbd>
            <Kbd>ArrowDown</Kbd> Move
          </span>
          <span>
            <Kbd>Enter</Kbd> Choose
          </span>
          <span>
            <Kbd>Escape</Kbd> Close
          </span>
        </div>
      </dialog>
    </>
  );
}
