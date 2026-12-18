"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { useHoldPage } from "./hold";
import { Kbd } from "./kbd";
import { copyText } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";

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

/** A page can mount search in its sidebar, header and menu. Only one owns a shortcut at a time. */
const owners: { trigger: HTMLButtonElement; dialog: HTMLDialogElement; show: () => void; hide: () => void }[] = [];

/** Whether the keyboard has a Command key. Undefined until the page runs in a browser. */
const isApplePlatform = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
/** The platform never changes, so there is nothing to watch. */
const keepsStill = () => () => {};

/**
 * Search over a fixed list: a trigger in the header, then a card over the page. ⌘K, Ctrl K or / opens it.
 * Arrow keys move, Enter opens or copies, Escape closes. With nothing typed it lists the first group.
 * A line that opens a page is a real link: a middle click or ⌘-click opens it in a new tab.
 * Groups whose best answer matches by name come before groups that match only by value or hidden words.
 */
export function Command(props: { items: CommandItem[]; placeholder: string; icon?: ReactNode }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  useHoldPage(open);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);
  const isPressOnVeil = useRef(false);
  // The trigger names the platform's key: ⌘ on Apple keyboards, Ctrl elsewhere. Hidden until known, so it never shows the wrong one.
  const hasCommandKey = useSyncExternalStore<boolean | undefined>(keepsStill, isApplePlatform, () => undefined);

  const groups = useMemo(() => {
    const hits = query.trim()
      ? props.items.map((item) => match(item, query.trim())).filter((h): h is Hit => h !== null)
      : props.items.filter((item) => item.group === props.items[0]?.group).map((item) => ({ item, score: 0, at: -1, length: 0 }));
    const order = [...new Set(props.items.map((i) => i.group))];
    // Inside a group the best answer comes first. Groups keep their order, except that a group whose best answer
    // matches by name comes before one that matches only by a value or a hidden word.
    return order
      .map((name) => ({ name, hits: hits.filter((h) => h.item.group === name).sort((a, b) => b.score - a.score).slice(0, 8) }))
      .filter((g) => g.hits.length)
      .map((g, at) => ({ ...g, at, best: Math.min(g.hits[0]?.score ?? 0, 2) }))
      .sort((a, b) => b.best - a.best || a.at - b.at);
  }, [props.items, query]);
  const flat = groups.flatMap((g) => g.hits);

  // The browser can still paint a closed dialog during its fade. Reset before the next
  // opening so the default group never replaces the filtered results on the way out.
  const show = useCallback(() => {
    setQuery("");
    setActive(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!trigger.current || !ref.current) return;
    const me = { trigger: trigger.current, dialog: ref.current, show, hide: () => setOpen(false) };
    owners.push(me);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (owners[0] !== me || e.defaultPrevented || e.isComposing) return;
      if (e.target instanceof Element && e.target.closest(".interspan-terminal, [role=menu], [role=listbox]")) return;
      if (document.querySelector('dialog[open]:not(.interspan-command), [aria-modal=true]:not(.interspan-command)')) return;
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        const current = owners.find((owner) => owner.dialog.open);
        if (current) current.hide();
        else (owners.find((owner) => owner.trigger.getClientRects().length) ?? me).show();
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      owners.splice(owners.indexOf(me), 1);
    };
  }, [show]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      input.current?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (hit: Hit | undefined, isNewTab = false) => {
    if (!hit) return;
    const { item } = hit;
    if (item.href !== undefined) {
      if (isNewTab) {
        window.open(item.href, "_blank", "noopener");
        return;
      }
      // Through the link itself, so whatever answers a click on it (a router, a preview) answers this too.
      const link = list.current?.querySelector<HTMLAnchorElement>('a[aria-selected="true"]');
      if (link) {
        link.click();
        return;
      }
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
      clearTimeout(copiedTimer.current);
      setCopied(item.copy);
      copiedTimer.current = setTimeout(() => setCopied(null), 1200);
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // A search field takes the first Escape to clear itself. Here Escape always closes, typed or not.
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (flat.length ? (a + step + flat.length) % flat.length : 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      choose(flat[active], e.metaKey || e.ctrlKey);
    }
  };

  let index = -1;
  const row = (hit: Hit): ReactNode => {
    index += 1;
    const i = index;
    const value = hit.item.copy;
    const does = hit.item.copy !== undefined ? "Copy" : hit.item.run ? "Run" : "Open";
    const isCopied = value !== undefined && copied === value;
    const shared = {
      id: `${id}-${i}`,
      className: "interspan-command-item",
      role: "option",
      "aria-selected": i === active,
      onPointerMove: () => i !== active && setActive(i),
    };
    const content = (
      <>
        <span className="interspan-command-title">
          <Title hit={hit} />
        </span>
        {hit.item.trail ? <span className="interspan-command-trail">{hit.item.trail}</span> : null}
        <span className="interspan-command-does" data-copied={isCopied ? "" : undefined}>
          {isCopied ? "Copied" : does}
        </span>
      </>
    );
    const key = `${hit.item.group}-${hit.item.title}-${hit.item.href ?? hit.item.copy ?? hit.item.trail ?? ""}`;
    // A page is a real link, so the browser's own ways to open it (middle click, ⌘ or Ctrl click) all work.
    // A plain click follows it and closes the card; a click that opens a new tab leaves the card open.
    if (hit.item.href !== undefined)
      return (
        <a
          key={key}
          {...shared}
          href={hit.item.href}
          tabIndex={-1}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            setOpen(false);
          }}
        >
          {content}
        </a>
      );
    return (
      <div key={key} {...shared} onClick={() => choose(hit)}>
        {content}
      </div>
    );
  };

  return (
    <>
      <button ref={trigger} className="interspan-command-trigger" type="button" onClick={show}>
        {props.icon ? <span className="interspan-command-trigger-icon" aria-hidden="true">{props.icon}</span> : null}
        <span className="interspan-command-trigger-label">Search</span>
        <span className="interspan-command-trigger-keys" data-ready={hasCommandKey === undefined ? undefined : ""}>
          {hasCommandKey === false ? <kbd className="interspan-kbd">Ctrl</kbd> : <Kbd>Command</Kbd>}
          <Kbd>K</Kbd>
        </span>
      </button>
      <dialog
        ref={ref}
        className="interspan-command"
        aria-label={props.placeholder}
        onClose={(e) => {
          if (!e.currentTarget.open) setOpen(false);
        }}
        // Only a press that starts and ends on the veil closes it: selecting the query and letting go outside keeps it open.
        onPointerDown={(e) => (isPressOnVeil.current = e.target === e.currentTarget)}
        onClick={(e) => {
          if (isPressOnVeil.current && e.target === e.currentTarget) setOpen(false);
          isPressOnVeil.current = false;
        }}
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
          onChange={(e) => {
            setQuery(e.currentTarget.value);
            setActive(0);
          }}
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
        <ScrollThumb axis="y" />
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
