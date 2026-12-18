import { createEffect, createMemo, createSignal, createUniqueId, For, onCleanup, onMount, Show, type JSX } from "solid-js";
import { holdPage } from "./hold";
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
  return (
    <Show when={props.hit.at >= 0 && props.hit.length} fallback={props.hit.item.title}>
      {props.hit.item.title.slice(0, props.hit.at)}
      <mark>{props.hit.item.title.slice(props.hit.at, props.hit.at + props.hit.length)}</mark>
      {props.hit.item.title.slice(props.hit.at + props.hit.length)}
    </Show>
  );
}

/** A page can mount search in its sidebar, header and menu. Only one owns a shortcut at a time. */
const owners: { trigger: HTMLButtonElement; dialog: HTMLDialogElement; show: () => void; hide: () => void }[] = [];

/** Whether the keyboard has a Command key. */
const isApplePlatform = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

/**
 * Search over a fixed list: a trigger in the header, then a card over the page. ⌘K, Ctrl K or / opens it.
 * Arrow keys move, Enter opens or copies, Escape closes. With nothing typed it lists the first group.
 * A line that opens a page is a real link: a middle click or ⌘-click opens it in a new tab.
 * Groups whose best answer matches by name come before groups that match only by value or hidden words.
 */
export function Command(props: { items: CommandItem[]; placeholder: string; icon?: JSX.Element }) {
  let trigger!: HTMLButtonElement;
  let dialog!: HTMLDialogElement;
  let input!: HTMLInputElement;
  let list!: HTMLDivElement;
  const id = createUniqueId();
  const [open, setOpen] = createSignal(false);
  holdPage(open);
  const [query, setQuery] = createSignal("");
  const [active, setActive] = createSignal(0);
  const [copied, setCopied] = createSignal<string | null>(null);
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(copiedTimer));
  let isPressOnVeil = false;
  // The trigger names the platform's key: ⌘ on Apple keyboards, Ctrl elsewhere. Hidden until known, so it never shows the wrong one.
  const [hasCommandKey, setHasCommandKey] = createSignal<boolean>();
  onMount(() => setHasCommandKey(isApplePlatform()));

  const groups = createMemo(() => {
    const typed = query().trim();
    const hits = typed
      ? props.items.map((item) => match(item, typed)).filter((h): h is Hit => h !== null)
      : props.items.filter((item) => item.group === props.items[0]?.group).map((item) => ({ item, score: 0, at: -1, length: 0 }));
    const order = [...new Set(props.items.map((i) => i.group))];
    // Inside a group the best answer comes first. Groups keep their order, except that a group whose best answer
    // matches by name comes before one that matches only by a value or a hidden word.
    let index = 0;
    return order
      .map((name) => ({ name, hits: hits.filter((h) => h.item.group === name).sort((a, b) => b.score - a.score).slice(0, 8) }))
      .filter((g) => g.hits.length)
      .map((g, at) => ({ ...g, at, best: Math.min(g.hits[0]?.score ?? 0, 2) }))
      .sort((a, b) => b.best - a.best || a.at - b.at)
      .map((g) => ({ ...g, hits: g.hits.map((hit) => ({ hit, index: index++ })) }));
  });
  const flat = () => groups().flatMap((g) => g.hits.map((h) => h.hit));

  // The browser can still paint a closed dialog during its fade. Reset before the next
  // opening so the default group never replaces the filtered results on the way out.
  const show = () => {
    setQuery("");
    setActive(0);
    setOpen(true);
  };

  onMount(() => {
    const me = { trigger, dialog, show, hide: () => setOpen(false) };
    owners.push(me);
    const onKey = (e: KeyboardEvent) => {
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
    onCleanup(() => {
      removeEventListener("keydown", onKey);
      owners.splice(owners.indexOf(me), 1);
    });
  });

  createEffect(() => {
    if (open() && !dialog.open) {
      dialog.showModal();
      input.focus();
    }
    if (!open() && dialog.open) dialog.close();
  });

  createEffect(() => {
    void active();
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  });

  const choose = (hit: Hit | undefined, isNewTab = false) => {
    if (!hit) return;
    const { item } = hit;
    if (item.href !== undefined) {
      if (isNewTab) {
        window.open(item.href, "_blank", "noopener");
        return;
      }
      // Through the link itself, so whatever answers a click on it (a router, a preview) answers this too.
      const link = list.querySelector<HTMLAnchorElement>('a[aria-selected="true"]');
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
    const value = item.copy;
    copyText(value).then((isCopied) => {
      if (!isCopied) return;
      clearTimeout(copiedTimer);
      setCopied(value);
      copiedTimer = setTimeout(() => setCopied(null), 1200);
    });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    // A search field takes the first Escape to clear itself. Here Escape always closes, typed or not.
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    const count = flat().length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => (count ? (a + step + count) % count : 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      choose(flat()[active()], e.metaKey || e.ctrlKey);
    }
  };

  const Row = (row: { hit: Hit; index: number }) => {
    const value = row.hit.item.copy;
    const does = row.hit.item.copy !== undefined ? "Copy" : row.hit.item.run ? "Run" : "Open";
    const isCopied = () => value !== undefined && copied() === value;
    const shared = {
      id: `${id}-${row.index}`,
      class: "interspan-command-item",
      role: "option" as const,
      get "aria-selected"() { return row.index === active(); },
      onPointerMove: () => row.index !== active() && setActive(row.index),
    };
    const Content = () => (
      <>
        <span class="interspan-command-title">
          <Title hit={row.hit} />
        </span>
        <Show when={row.hit.item.trail}>
          <span class="interspan-command-trail">{row.hit.item.trail}</span>
        </Show>
        <span class="interspan-command-does" data-copied={isCopied() ? "" : undefined}>
          {isCopied() ? "Copied" : does}
        </span>
      </>
    );
    // A page is a real link, so the browser's own ways to open it (middle click, ⌘ or Ctrl click) all work.
    // A plain click follows it and closes the card; a click that opens a new tab leaves the card open.
    return (
      <Show
        when={row.hit.item.href}
        fallback={
          <div {...shared} onClick={() => choose(row.hit)}>
            <Content />
          </div>
        }
      >
        {(href) => (
          <a
            {...shared}
            href={href()}
            tabIndex={-1}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              setOpen(false);
            }}
          >
            <Content />
          </a>
        )}
      </Show>
    );
  };

  return (
    <>
      <button ref={trigger} class="interspan-command-trigger" type="button" onClick={show}>
        {props.icon ? <span class="interspan-command-trigger-icon" aria-hidden="true">{props.icon}</span> : null}
        <span class="interspan-command-trigger-label">Search</span>
        <span class="interspan-command-trigger-keys" data-ready={hasCommandKey() === undefined ? undefined : ""}>
          <Show when={hasCommandKey() === false} fallback={<Kbd>Command</Kbd>}>
            <kbd class="interspan-kbd">Ctrl</kbd>
          </Show>
          <Kbd>K</Kbd>
        </span>
      </button>
      <dialog
        ref={dialog}
        class="interspan-command"
        aria-label={props.placeholder}
        onClose={(e) => {
          if (!e.currentTarget.open) setOpen(false);
        }}
        // Only a press that starts and ends on the veil closes it: selecting the query and letting go outside keeps it open.
        onPointerDown={(e) => (isPressOnVeil = e.target === e.currentTarget)}
        onClick={(e) => {
          if (isPressOnVeil && e.target === e.currentTarget) setOpen(false);
          isPressOnVeil = false;
        }}
      >
        <input
          ref={input}
          class="interspan-command-input"
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={flat().length ? `${id}-${active()}` : undefined}
          autocomplete="off"
          spellcheck={false}
          placeholder={props.placeholder}
          value={query()}
          onInput={(e) => {
            setQuery(e.currentTarget.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
        <div ref={list} class="interspan-command-list" id={`${id}-list`} role="listbox">
          <Show when={groups().length} fallback={<div class="interspan-command-empty">Nothing matches “{query().trim()}”</div>}>
            <For each={groups()}>
              {(g) => (
                <div class="interspan-command-group" role="group" aria-label={g.name}>
                  <div class="interspan-command-group-name" aria-hidden="true">
                    {g.name}
                  </div>
                  <For each={g.hits}>{(row) => <Row hit={row.hit} index={row.index} />}</For>
                </div>
              )}
            </For>
          </Show>
        </div>
        <ScrollThumb axis="y" />
        <div class="interspan-command-keys" aria-hidden="true">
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
