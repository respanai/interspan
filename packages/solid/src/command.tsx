import { BeforeTitle, type Issue } from "./issue-key";
import { createOnPage } from "./on-page";
import { batch, createEffect, createMemo, createSignal, createUniqueId, For, onCleanup, onMount, Show, type JSX } from "solid-js";
import { Anchor } from "./link";
import { commandGroups, commandKey, type Hit } from "./command-match";
import { holdPage } from "./hold";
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
  icon?: JSX.Element;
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
  return (
    <Show when={props.hit.at >= 0 && props.hit.length} fallback={props.hit.item.title}>
      {props.hit.item.title.slice(0, props.hit.at)}
      <mark>{props.hit.item.title.slice(props.hit.at, props.hit.at + props.hit.length)}</mark>
      {props.hit.item.title.slice(props.hit.at + props.hit.length)}
    </Show>
  );
}

/** A page can mount search in its sidebar, header and menu. Only one owns a shortcut at a time. */
const owners: { trigger: () => HTMLButtonElement | undefined; dialog: HTMLDialogElement; show: () => void; hide: () => void }[] = [];

/** Whether the keyboard has a Command key. */
const isApplePlatform = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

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
    icon?: JSX.Element;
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
  let trigger: HTMLButtonElement | undefined;
  let dialog!: HTMLDialogElement;
  let input!: HTMLInputElement;
  let list!: HTMLDivElement;
  const id = createUniqueId();
  const [isOwnOpen, setIsOwnOpen] = createSignal(false);
  const open = createMemo(() => props.open ?? isOwnOpen());
  holdPage(open);
  const [query, setQuery] = createSignal("");
  // The line someone moved to, by its own name. Until they move it is the first one, whatever answers come in.
  const [picked, setPicked] = createSignal<string | null>(null);
  const [copied, setCopied] = createSignal<string | null>(null);
  let copiedTimer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(copiedTimer));
  let isPressOnVeil = false;
  // The trigger names the platform's key: ⌘ on Apple keyboards, Ctrl elsewhere. Hidden until known, so it never shows the wrong one.
  const [hasCommandKey, setHasCommandKey] = createSignal<boolean>();
  onMount(() => setHasCommandKey(isApplePlatform()));

  const sources = () => props.sources ?? [];
  const [loaded, setLoaded] = createSignal<Loaded<CommandItem>[]>([]);
  const loaders: ReturnType<typeof optionLoader<CommandItem>>[] = [];
  const stop = () => loaders.forEach((loader) => loader.stop());
  onCleanup(stop);
  const look = (words: string, rest?: number) =>
    sources().forEach((source, i) => {
      if (rest === 0 && loaded()[i]?.status !== "failed") return;
      const loader = (loaders[i] ??= optionLoader((now) => setLoaded((all) => sources().map((_, at) => (at === i ? now : (all[at] ?? NONE))))));
      loader.find(words.trim(), source.load, rest);
    });
  const type = (words: string) => {
    batch(() => {
      setQuery(words);
      setPicked(null);
      look(words);
    });
    list.scrollTop = 0;
  };
  const setOpen = (next: boolean) => {
    if (!next) stop();
    setIsOwnOpen(next);
    props.onOpenChange?.(next);
  };

  const groups = createMemo(() => {
    let index = 0;
    return commandGroups(props.items, loaded().flatMap((one) => one.options ?? []), query(), props.start).map((g) => ({
      name: g.name,
      hasIcons: g.hits.some((hit) => hit.item.icon),
      hasStatus: g.hits.some((hit) => hit.item.status),
      hits: g.hits.map((hit) => ({ hit, index: index++ })),
    }));
  });
  const flat = () => groups().flatMap((g) => g.hits.map((h) => h.hit));
  const active = createMemo(() => Math.max(0, flat().findIndex((hit) => commandKey(hit.item) === picked())));
  const isLoading = () => loaded().some((one) => one.status === "loading");
  const failed = () => sources().filter((_, i) => loaded()[i]?.status === "failed").map((source) => source.name);
  const retry = () => look(query(), 0);

  onMount(() => {
    const me = { trigger: () => trigger, dialog, show: () => setOpen(true), hide: () => setOpen(false) };
    owners.push(me);
    const onKey = (e: KeyboardEvent) => {
      if (owners[0] !== me || e.defaultPrevented || e.isComposing) return;
      if (e.target instanceof Element && e.target.closest(".interspan-terminal, [role=menu], [role=listbox]")) return;
      if (document.querySelector('dialog:modal:not(.interspan-command), [aria-modal=true]:not(.interspan-command)')) return;
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing && !props.chordOnly)) {
        e.preventDefault();
        const current = owners.find((owner) => owner.dialog.open);
        if (current) current.hide();
        else (owners.find((owner) => owner.trigger()?.getClientRects().length) ?? me).show();
      }
    };
    addEventListener("keydown", onKey);
    onCleanup(() => {
      removeEventListener("keydown", onKey);
      owners.splice(owners.indexOf(me), 1);
    });
  });

  const isOnPage = createOnPage(() => dialog);
  createEffect(() => {
    if (open() && isOnPage() && !dialog.open) {
      // Every opening starts clean. The browser still paints a closed card during its fade, so it is cleared on the way in.
      batch(() => {
        setQuery("");
        setPicked(null);
        setLoaded([]);
      });
      dialog.showModal();
      input.focus();
    }
    if (!open() && dialog.open) dialog.close();
  });

  createEffect(() => {
    void active();
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  });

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
      const link = list.querySelector<HTMLAnchorElement>('a[aria-selected="true"]');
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
    const value = item.copy;
    copyText(value).then((isCopied) => {
      if (!isCopied) return;
      clearTimeout(copiedTimer);
      setCopied(value);
      copiedTimer = setTimeout(() => setCopied(null), 1200);
    });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (isComposing(e)) return;
    // A search field takes the first Escape to clear itself. Here Escape always closes, typed or not.
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    const lines = flat();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      const next = lines[(active() + step + lines.length) % lines.length];
      if (next) setPicked(commandKey(next.item));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (lines.length) choose(lines[active()], e.metaKey || e.ctrlKey);
      else if (failed().length) retry();
    }
  };

  const Row = (row: { hit: Hit<CommandItem>; index: number; hasIcons: boolean; hasStatus: boolean }) => {
    const value = row.hit.item.copy;
    const does = row.hit.item.copy !== undefined ? say("Copy") : row.hit.item.run ? say("Run") : say("Open");
    const isCopied = () => value !== undefined && copied() === value;
    const shared = {
      id: `${id}-${row.index}`,
      class: "interspan-command-item",
      role: "option" as const,
      get "aria-selected"() { return row.index === active(); },
      onPointerMove: () => row.index !== active() && setPicked(commandKey(row.hit.item)),
    };
    const Content = () => (
      <>
        <span class="interspan-command-words">
          <Show when={row.hasStatus}>
            <span class="interspan-command-icon">
              <Show when={row.hit.item.status}>{(status) => <StatusMark {...status()} />}</Show>
            </span>
          </Show>
          <Show when={row.hasIcons}>
            <span class="interspan-command-icon" aria-hidden="true">
              {row.hit.item.icon}
            </span>
          </Show>
          <span class="interspan-command-title">
            <BeforeTitle issue={row.hit.item.issue} /><Title hit={row.hit} />
          </span>
          <AfterName tag={row.hit.item.tag} />
          <Show when={row.hit.item.detail}>
            <span class="interspan-command-detail">{row.hit.item.detail}</span>
          </Show>
        </span>
        <Show when={!row.hit.item.keys && row.hit.item.trail}>
          <span class="interspan-command-trail">{row.hit.item.trail}</span>
        </Show>
        <Show when={row.hit.item.keys}>
          {(keys) => (
            <span class="interspan-command-trail">
              <For each={keys()}>{(name) => <Kbd>{name}</Kbd>}</For>
            </span>
          )}
        </Show>
        <span class="interspan-command-does" data-copied={isCopied() ? "" : undefined}>
          {isCopied() ? say("Copied") : does}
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
          <Anchor
            {...shared}
            href={href()}
            tabIndex={-1}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              setOpen(false);
            }}
          >
            <Content />
          </Anchor>
        )}
      </Show>
    );
  };

  return (
    <>
      <Show when={props.open === undefined}>
        <button ref={trigger} class="interspan-command-trigger" type="button" onClick={() => setOpen(true)}>
          {props.icon ? <span class="interspan-command-trigger-icon" aria-hidden="true">{props.icon}</span> : null}
          <span class="interspan-command-trigger-label">{say("Search")}</span>
          <span class="interspan-command-trigger-keys" data-ready={hasCommandKey() === undefined ? undefined : ""}>
            <Show when={hasCommandKey() === false} fallback={<Kbd>Command</Kbd>}>
              <kbd class="interspan-kbd">Ctrl</kbd>
            </Show>
            <Kbd>K</Kbd>
          </span>
        </button>
      </Show>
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
        <span class="interspan-visually-hidden" role="status">
          {copied() === null ? "" : say("Copied")}
        </span>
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
          onInput={(e) => type(e.currentTarget.value)}
          onKeyDown={onKeyDown}
        />
        <div class="interspan-command-finding" data-on={isLoading() ? "" : undefined} />
        <div ref={list} class="interspan-command-list" id={`${id}-list`} role="listbox" aria-label={props.placeholder} aria-busy={isLoading() || undefined}>
          <For each={groups()}>
            {(g) => (
              <div class="interspan-command-group" role="group" aria-label={g.name}>
                <div class="interspan-command-group-name" aria-hidden="true">
                  {g.name}
                </div>
                <For each={g.hits}>{(row) => <Row hit={row.hit} index={row.index} hasIcons={g.hasIcons} hasStatus={g.hasStatus} />}</For>
              </div>
            )}
          </For>
          <Show
            when={failed().length}
            fallback={
              // While it looks, the line keeps its room and says nothing.
              <Show when={!groups().length}>
                <p class="interspan-command-empty" role="status">
                  {isLoading() ? "\u00a0" : say("No matches for “{query}”", { query: query().trim() })}
                </p>
              </Show>
            }
          >
            <p class="interspan-command-empty" role="status">
              {say("Could not search {places}.", { places: failed().join(", ") })}{" "}
              <button type="button" class="interspan-command-retry" onClick={retry}>
                {say("Try again")}
              </button>
            </p>
          </Show>
        </div>
        <ScrollThumb axis="y" />
        <div class="interspan-command-keys" aria-hidden="true">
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
