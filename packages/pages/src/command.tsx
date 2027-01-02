"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { BeforeTitle, type Issue } from "./issue-key";
import { Anchor } from "./link";
import { commandGroups, commandKey, type Hit } from "./command-match";
import { useHoldPage } from "./hold";
import { Kbd } from "./kbd";
import { AfterName, StatusMark, type NameTag, type StatusTone } from "./badge";
import type { StatusIconName } from "./status-icons";
import { optionLoader, type Loaded } from "./option-loader";
import { copyText } from "./copy-button";
import { isComposing } from "./press";
import { ScrollThumb } from "./scroll-thumb";
import { say } from "./words";
import { safeHref } from "./link-opening";

/** One thing to find. It opens a page, copies a value such as a token, or runs an action such as a mode switch. */
export type CommandItem = {
  group: string;
  title: string;
  /** The issue it is about, before the title: how urgent it is and its key. Put the key in `keywords` to find it by. */
  issue?: Issue;
  /** A mark before the title, as a provider's logo. */
  icon?: ReactNode;
  /** Right after the title, for a person: what to know of them, as OOO. */
  tag?: NameTag;
  /** How it stands, as a mark before the icon. Its label is read out and found by. */
  status?: { label: string; tone: StatusTone; mark: StatusIconName };
  /** What tells it from another of the same name, soft after the title: an owner, an email. */
  detail?: string;
  /** What ends the line: a value, a kind. */
  trail?: string;
  /** Or the keys that do the same, each by its name: ["G", "H"]. It shows them; the page listens for them. */
  keys?: string[];
  /** More words that should find it, never shown. */
  keywords?: string;
} & (
  | { href: string; copy?: never; run?: never }
  | { copy: string; href?: never; run?: never }
  | { run: () => void; href?: never; copy?: never }
);

/** Lines looked up while someone types, as projects on a server. `name` says what is missing when a search fails. */
export type CommandSource = { name: string; load: (words: string, signal: AbortSignal) => Promise<readonly CommandItem[]> };

/** The title with what was typed set in ink, the rest soft. */
function Title(props: { hit: Hit<CommandItem> }) {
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
const owners: { trigger: HTMLButtonElement | null; dialog: HTMLDialogElement; show: () => void; hide: () => void }[] = [];

/** Whether the keyboard has a Command key. Undefined until the page runs in a browser. */
const isApplePlatform = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
/** The platform never changes, so there is nothing to watch. */
const keepsStill = () => () => {};

const NONE: Loaded<CommandItem> = { status: "idle", options: null };

type CommandProps = {
  /** What it knows at once: pages, values, actions. */
  items: CommandItem[];
  /** What it looks up while someone types. Each shows as it answers, ranked as it came, and can fail on its own. */
  sources?: CommandSource[];
  placeholder: string;
  /** The groups listed before anything is typed. Without it, the first one. */
  start?: string[];
  /** Only ⌘K and Ctrl K open it, never / alone. For a reader who turned single-key shortcuts off (WCAG 2.1.4). */
  chordOnly?: boolean;
} & (
  | {
    /** A mark before the words. */
    icon?: ReactNode;
    open?: never;
    onOpenChange?: never;
  }
  /** Held by the page, which draws its own opener. ⌘K, Ctrl K and / still open it. */
  | {
    /** Whether it is open. */
    open: boolean;
    /** Runs when it asks to open or close. */
    onOpenChange: (open: boolean) => void;
    icon?: never;
  }
);

/**
 * Search over everything: a trigger in the header, then a card over the page. ⌘K, Ctrl K or / opens it.
 * Arrow keys move, Enter opens or copies, Escape closes. With nothing typed it lists the first group.
 * A line that opens a page is a real link: a middle click or ⌘-click opens it in a new tab.
 * Groups whose best answer matches by name come before groups that match only by value or hidden words.
 */
export function Command(props: CommandProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const [isOwnOpen, setIsOwnOpen] = useState(false);
  const open = props.open ?? isOwnOpen;
  useHoldPage(open);
  const [query, setQuery] = useState("");
  // The line someone moved to, by its own name. Until they move it is the first one, whatever answers come in.
  const [picked, setPicked] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);
  const isPressOnVeil = useRef(false);
  // The trigger names the platform's key: ⌘ on Apple keyboards, Ctrl elsewhere. Hidden until known, so it never shows the wrong one.
  const hasCommandKey = useSyncExternalStore<boolean | undefined>(keepsStill, isApplePlatform, () => undefined);

  const { items, sources = [], start, chordOnly = false } = props;
  const [loaded, setLoaded] = useState<Loaded<CommandItem>[]>([]);
  const loaders = useRef<ReturnType<typeof optionLoader<CommandItem>>[]>([]);
  const stop = () => loaders.current.forEach((loader) => loader.stop());
  useEffect(() => stop, []);
  const look = (words: string, rest?: number) =>
    sources.forEach((source, i) => {
      if (rest === 0 && loaded[i]?.status !== "failed") return;
      const loader = (loaders.current[i] ??= optionLoader((now) => setLoaded((all) => sources.map((_, at) => (at === i ? now : (all[at] ?? NONE))))));
      loader.find(words.trim(), source.load, rest);
    });
  const type = (words: string) => {
    setQuery(words);
    setPicked(null);
    if (list.current) list.current.scrollTop = 0;
    look(words);
  };

  // Every opening starts clean. The browser still paints a closed card during its fade, so it is cleared on the way in.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setPicked(null);
      setLoaded([]);
    }
  }
  const { onOpenChange } = props;
  const setOpen = useCallback(
    (next: boolean) => {
      if (!next) stop();
      setIsOwnOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  const groups = useMemo(() => commandGroups(items, loaded.flatMap((one) => one.options ?? []), query, start), [items, loaded, query, start]);
  const flat = groups.flatMap((g) => g.hits);
  const active = Math.max(0, flat.findIndex((hit) => commandKey(hit.item) === picked));
  const isLoading = loaded.some((one) => one.status === "loading");
  const failed = sources.filter((_, i) => loaded[i]?.status === "failed").map((source) => source.name);
  const retry = () => look(query, 0);

  useEffect(() => {
    if (!ref.current) return;
    const me = { trigger: trigger.current, dialog: ref.current, show: () => setOpen(true), hide: () => setOpen(false) };
    owners.push(me);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (owners[0] !== me || e.defaultPrevented || e.isComposing) return;
      if (e.target instanceof Element && e.target.closest(".interspan-terminal, [role=menu], [role=listbox]")) return;
      if (document.querySelector('dialog:modal:not(.interspan-command), [aria-modal=true]:not(.interspan-command)')) return;
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !chordOnly)) {
        e.preventDefault();
        const current = owners.find((owner) => owner.dialog.open);
        if (current) current.hide();
        else (owners.find((owner) => owner.trigger?.getClientRects().length) ?? me).show();
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      owners.splice(owners.indexOf(me), 1);
    };
  }, [setOpen, chordOnly]);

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

  const choose = (hit: Hit<CommandItem> | undefined, isNewTab = false) => {
    if (!hit) return;
    const { item } = hit;
    if (item.href !== undefined) {
      const href = safeHref(item.href);
      if (href === undefined) return;
      if (isNewTab) {
        window.open(href, "_blank", "noopener");
        return;
      }
      // Through the link itself, so whatever answers a click on it (a router, a preview) answers this too.
      const link = list.current?.querySelector<HTMLAnchorElement>('a[aria-selected="true"]');
      if (link) {
        link.click();
        return;
      }
      setOpen(false);
      location.assign(href);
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
    if (isComposing(e.nativeEvent)) return;
    // A search field takes the first Escape to clear itself. Here Escape always closes, typed or not.
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      const next = flat[(active + step + flat.length) % flat.length];
      if (next) setPicked(commandKey(next.item));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (flat.length) choose(flat[active], e.metaKey || e.ctrlKey);
      else if (failed.length) retry();
    }
  };

  let index = -1;
  const row = (hit: Hit<CommandItem>, has: { icon: boolean; status: boolean }): ReactNode => {
    index += 1;
    const i = index;
    const value = hit.item.copy;
    const does = hit.item.copy !== undefined ? say("Copy") : hit.item.run ? say("Run") : say("Open");
    const isCopied = value !== undefined && copied === value;
    const key = commandKey(hit.item);
    const shared = {
      id: `${id}-${i}`,
      className: "interspan-command-item",
      role: "option",
      "aria-selected": i === active,
      onPointerMove: () => i !== active && setPicked(key),
    };
    const content = (
      <>
        <span className="interspan-command-words">
          {has.status ? <span className="interspan-command-icon">{hit.item.status ? <StatusMark {...hit.item.status} /> : null}</span> : null}
          {has.icon ? (
            <span className="interspan-command-icon" aria-hidden="true">
              {hit.item.icon}
            </span>
          ) : null}
          <span className="interspan-command-title">
            <BeforeTitle issue={hit.item.issue} /><Title hit={hit} />
          </span>
          <AfterName tag={hit.item.tag} />
          {hit.item.detail ? <span className="interspan-command-detail">{hit.item.detail}</span> : null}
        </span>
        {hit.item.trail && !hit.item.keys ? <span className="interspan-command-trail">{hit.item.trail}</span> : null}
        {hit.item.keys ? (
          <span className="interspan-command-trail">
            {hit.item.keys.map((name) => (
              <Kbd key={name}>{name}</Kbd>
            ))}
          </span>
        ) : null}
        <span className="interspan-command-does" data-copied={isCopied ? "" : undefined}>
          {isCopied ? say("Copied") : does}
        </span>
      </>
    );
    // A page is a real link, so the browser's own ways to open it (middle click, ⌘ or Ctrl click) all work.
    // A plain click follows it and closes the card; a click that opens a new tab leaves the card open.
    if (hit.item.href !== undefined)
      return (
        <Anchor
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
        </Anchor>
      );
    return (
      <div key={key} {...shared} onClick={() => choose(hit)}>
        {content}
      </div>
    );
  };

  return (
    <>
      {props.open === undefined ? (
        <button ref={trigger} className="interspan-command-trigger" type="button" onClick={() => setOpen(true)}>
          {props.icon ? <span className="interspan-command-trigger-icon" aria-hidden="true">{props.icon}</span> : null}
          <span className="interspan-command-trigger-label">{say("Search")}</span>
          <span className="interspan-command-trigger-keys" data-ready={hasCommandKey === undefined ? undefined : ""}>
            {hasCommandKey === false ? <kbd className="interspan-kbd">Ctrl</kbd> : <Kbd>Command</Kbd>}
            <Kbd>K</Kbd>
          </span>
        </button>
      ) : null}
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
        <span className="interspan-visually-hidden" role="status">
          {copied === null ? "" : say("Copied")}
        </span>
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
          onChange={(e) => type(e.currentTarget.value)}
          onKeyDown={onKeyDown}
        />
        <div className="interspan-command-finding" data-on={isLoading ? "" : undefined} />
        <div ref={list} className="interspan-command-list" id={`${id}-list`} role="listbox" aria-label={props.placeholder} aria-busy={isLoading || undefined}>
          {groups.map((g) => (
              <div key={g.name} className="interspan-command-group" role="group" aria-label={g.name}>
                <div className="interspan-command-group-name" aria-hidden="true">
                  {g.name}
                </div>
                {g.hits.map((hit) => row(hit, { icon: g.hits.some((one) => one.item.icon), status: g.hits.some((one) => one.item.status) }))}
              </div>
            ))}
          {failed.length ? (
            <p className="interspan-command-empty" role="status">
              {say("Could not search {places}.", { places: failed.join(", ") })}{" "}
              <button type="button" className="interspan-command-retry" onClick={retry}>
                {say("Try again")}
              </button>
            </p>
          ) : groups.length ? null : (
            // While it looks, the line keeps its room and says nothing.
            <p className="interspan-command-empty" role="status">{isLoading ? "\u00a0" : say("No matches for “{query}”", { query: query.trim() })}</p>
          )}
        </div>
        <ScrollThumb axis="y" />
        <div className="interspan-command-keys" aria-hidden="true">
          <span>
            <Kbd>ArrowUp</Kbd>
            <Kbd>ArrowDown</Kbd> {say("Move")}
          </span>
          <span>
            <Kbd>Enter</Kbd> {say("Choose")}
          </span>
          <span>
            <Kbd>Escape</Kbd> {say("Close")}
          </span>
        </div>
      </dialog>
    </>
  );
}
