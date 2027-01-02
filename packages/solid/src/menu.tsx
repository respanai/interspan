import { createEffect, createMemo, createSignal, createUniqueId, For, Index, onCleanup, Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import { flag, passThrough, type ControlPassThroughProps } from "./flag";
import { EmojiPanel, type EmojiChoice, type EmojiGroup } from "./emoji-picker";
import { createPlacement, floatingHost } from "./float";
import { Avatar, type Presence } from "./avatar";
import { AfterName, type NameTag } from "./badge";
import { Anchor } from "./link";
import type { ButtonSize } from "./button";
import { Kbd } from "./kbd";
import { moveFocus } from "./keyboard";
import { fillTouched, hasSlipped, isTouch, LONG_PRESS, onLongPress, raiseSheet, spendClick, WRITTEN_IN } from "./long-press";
import { CopyLabel, createCopy } from "./copy-button";
import { spendPress } from "./press";
import { readingKey } from "./tab-stops";
import { ScrollThumb } from "./scroll-thumb";
import { Text } from "./text";
import { say } from "./words";

type Shared = {
  name: string;
  icon?: JSX.Element;
  /** Start a new group when this row follows another group. */
  group?: string;
  danger?: boolean;
  /** Shown soft and not pressed, for an action that will be there again. Leave out one that can't apply. */
  disabled?: boolean;
  /** The keys that do the same, at the row's end, each by its name: ["Command", "K"]. It shows them; the page listens for them. */
  keys?: string[];
  /** Keep the surrounding mobile navigation open for an action inside it. */
  keepNavOpen?: boolean;
};
type Kinds = { href?: never; onSelect?: never; form?: never; checked?: never; options?: never; value?: never; onChange?: never };
type Kind<K> = K & Omit<Kinds, keyof K>;

/** A row that does one thing: a place with `href`, with `onSelect` something done here ("Copy as Markdown"), or with `form`
 * the id of a form on the page that it submits, such as Sign out posting to the server. */
export type MenuAction = Shared & (Kind<{ href: string }> | Kind<{ onSelect: () => void }> | Kind<{ form: string }>);

/**
 * A row in a menu: an action, or a setting.
 * With `checked` it is on or off: it carries a tick, and the menu stays open, so several can be set.
 * With `options` it is one choice of several: its name stands over them and the picked one carries the tick.
 */
export type MenuItem =
  | MenuAction
  | (Shared & Kind<{ checked: boolean; onChange: (checked: boolean) => void }>)
  | (Pick<Shared, "name" | "group"> &
      Kind<{ options: MenuOption[]; value: string; onChange: (value: string) => void }> & { icon?: never; danger?: never; disabled?: never; keys?: never; keepNavOpen?: never });

export type MenuOption = { value: string; label: string; icon?: JSX.Element; disabled?: boolean };

/** Reactions over a message's actions: the few used most in one row, and a mark at its end for all the others. */
export type MenuReactions = {
  /** The few in the row. Five fit a phone. */
  quick: readonly EmojiChoice[];
  /** All of them, by group. */
  groups: readonly EmojiGroup[];
  /** The ones you gave. */
  selected: readonly string[];
  /** Runs with the emoji and whether it is now yours. */
  onChange: (emoji: string, pressed: boolean) => void;
};

/** One line of the open list: an action, or one option of a choice. */
type MenuRow = {
  key: string;
  name: string;
  icon?: JSX.Element;
  role: "menuitem" | "menuitemcheckbox" | "menuitemradio";
  isChecked?: boolean;
  isDisabled: boolean;
  /** Parted from the row before it by a hairline. */
  isApart: boolean;
  /** The choice's name, over its first option. */
  heading?: string;
  item: MenuItem;
  pick: (close: (isReturningFocus: boolean) => void) => void;
};

function rowsOf(items: MenuItem[]): MenuRow[] {
  return items.flatMap((item, index): MenuRow[] => {
    const before = items[index - 1];
    const isApart = index > 0 && (item.group !== before?.group || item.options !== undefined || before?.options !== undefined);
    if (item.options)
      return item.options.map((option, at) => ({
        key: `${item.name} ${option.value}`,
        name: option.label,
        icon: option.icon,
        role: "menuitemradio",
        isChecked: option.value === item.value,
        isDisabled: option.disabled ?? false,
        isApart: at === 0 && isApart,
        heading: at === 0 ? item.name : undefined,
        item,
        pick: (close) => {
          close(true);
          item.onChange(option.value);
        },
      }));
    return [
      {
        key: item.name,
        name: item.name,
        icon: item.icon,
        role: item.checked === undefined ? "menuitem" : "menuitemcheckbox",
        isChecked: item.checked,
        isDisabled: item.disabled ?? false,
        isApart,
        item,
        pick: (close) => {
          if (item.checked !== undefined) return item.onChange(!item.checked);
          close(!item.href);
          item.onSelect?.();
          if (item.form) (document.getElementById(item.form) as HTMLFormElement | null)?.requestSubmit();
        },
      },
    ];
  });
}

const moreReactions = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>;

/** The row of reactions reads as the menu's first rows, so the same keys reach them. */
function reactionsOf(reactions: MenuReactions | undefined, more: () => void): MenuRow[] {
  if (!reactions) return [];
  const row = (name: string, icon: JSX.Element, pick: () => void, isChecked?: boolean): MenuRow => ({
    key: name, name, icon, isChecked, role: isChecked === undefined ? "menuitem" : "menuitemcheckbox", isDisabled: false, isApart: false, item: { name, onSelect: pick },
    pick: (close) => {
      close(true);
      pick();
    },
  });
  return [
    ...reactions.quick.map((choice) => {
      const isMine = reactions.selected.includes(choice.emoji);
      return row(choice.name, choice.icon?.() ?? choice.emoji, () => reactions.onChange(choice.emoji, !isMine), isMine);
    }),
    row(say("More reactions"), moreReactions(), more),
  ];
}

/** Whether the menu is open and where its keys start: the part the opener and the list share. */
function createMenuState() {
  const id = createUniqueId();
  const [anchor, setAnchor] = createSignal<HTMLElement>();
  let opener: HTMLElement | undefined;
  const setOpener = (el: HTMLElement | undefined) => (opener = el);
  const [isOpen, setIsOpen] = createSignal(false);
  const [start, setStart] = createSignal<"first" | "last">("first");
  const open = (at: "first" | "last") => {
    setStart(at);
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    setIsOpen(false);
    if (isReturningFocus) moveFocus(opener);
  };
  const openerProps = {
    "aria-haspopup": "menu" as const,
    get "aria-expanded"() { return isOpen(); },
    get "aria-controls"() { return isOpen() ? id : undefined; },
    get "data-open"() { return flag(isOpen()); },
    onClick: () => (isOpen() ? close(false) : open("first")),
    onKeyDown: (e: KeyboardEvent) => {
      if (isOpen()) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open(e.key === "ArrowUp" ? "last" : "first");
      }
    },
  };
  return { id, anchor, setAnchor, setOpener, isOpen, start, open, close, openerProps };
}

type MenuState = ReturnType<typeof createMenuState>;

/**
 * The open list every menu uses: the one raised surface everything that opens over the page shares (Picker, the date
 * panel), its rows a small control high. Focus moves into the rows, so a screen reader names each one: arrows move, Home
 * and End jump, a letter goes to the next row that starts with it, Enter or Space picks, Escape closes and gives focus
 * back, Tab closes and moves on. A disabled row is reached, so it is read out, and does nothing.
 * It is made when the menu opens and gone when it closes.
 */
function MenuList(props: { state: MenuState; items: MenuItem[]; label: string; alignEnd?: boolean; side?: "top" | "bottom"; current?: string; point?: { x: number; y: number }; reactions?: MenuReactions; onMoreReactions?: () => void; isSheet?: boolean; title?: string }) {
  const { state, point, isSheet } = props;
  const reactions = createMemo(() => reactionsOf(props.reactions, () => props.onMoreReactions?.()));
  const actions = createMemo(() => rowsOf(props.items));
  const rows = () => [...reactions(), ...actions()];
  const withIcons = () => actions().some((row) => row.icon);
  const [active, setActive] = createSignal(state.start() === "last" ? rows().length - 1 : 0);
  const [panel, setPanel] = createPlacement(() => !isSheet, state.anchor, props.side ?? "bottom", !point, props.alignEnd, point);
  createEffect(() => {
    const el = panel();
    if (isSheet && el) onCleanup(raiseSheet(el, () => state.close(false), state.anchor()));
  });
  // The row that is active has focus, so the keys and a screen reader are always on the same row.
  createEffect(() => {
    const row = panel()?.querySelectorAll<HTMLElement>('[role^="menuitem"]')[active()];
    // A sheet stands where the keyboard would be, so it takes the focus and the keyboard goes.
    if (isSheet) row?.focus({ preventScroll: true });
    else moveFocus(row);
    row?.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
  // A press anywhere else closes it. For a right click's menu that is a press on what it opened over, too.
  const onPress = (e: PointerEvent) => {
    const target = e.target as Node;
    if ((!point && state.anchor()?.contains(target)) || panel()?.contains(target)) return;
    spendPress(e);
    // Beside a sheet a press only closes it: what is there is under its veil.
    if (isSheet) spendClick();
    state.close(false);
  };
  addEventListener("pointerdown", onPress, true);
  onCleanup(() => removeEventListener("pointerdown", onPress, true));
  // Its last row can go while it is open, and an empty panel would hold no key.
  createEffect(() => {
    if (rows().length === 0) state.close(true);
  });
  const onKeyDown = (e: KeyboardEvent) => {
    const all = rows();
    const move = (to: number) => {
      e.preventDefault();
      setActive((to + all.length) % all.length);
    };
    // The reactions stand side by side: Left and Right go along them, Up and Down past them.
    const count = reactions().length;
    const isReaction = active() < count;
    const along = isReaction ? { ArrowRight: 1, ArrowLeft: -1 }[readingKey({ key: e.key, currentTarget: e.currentTarget })] : undefined;
    if (along) {
      e.preventDefault();
      setActive((active() + along + count) % count);
    } else if (isReaction && e.key === "ArrowDown" && actions().length) move(count);
    else if (e.key === "ArrowUp" && count && active() === count) move(0);
    else if (isReaction && e.key === "ArrowUp") move(all.length - 1);
    else if (e.key === "ArrowDown") move(active() + 1);
    else if (e.key === "ArrowUp") move(active() - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(all.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      state.close(true);
    } else if (e.key === "Tab") {
      // The list is drawn at the end of the page but belongs after its button: Tab goes on from there, Shift Tab back to it.
      if (e.shiftKey) e.preventDefault();
      state.close(true);
    }
    else if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const letter = e.key.toLowerCase();
      const next = all.findIndex((_, i) => all[(active() + 1 + i) % all.length]?.name.toLowerCase().startsWith(letter));
      if (next >= 0) move(active() + 1 + next);
    }
  };
  const host = () => floatingHost(state.anchor(), true);
  // Rows are kept by their place, so a tick that changes changes only itself and the row keeps focus.
  return (
    <Show when={host().container}>
      {(container) => (
        <Portal mount={container()}>
          {/* A press in the menu is not a press on the row it opened from, though Solid hands it on. */}
          <div ref={setPanel} popover="manual" class="interspan interspan-picker-panel" data-sheet={flag(!!isSheet)} data-mode={host().mode} onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
            <div class="interspan-picker-list interspan-scroll" data-axis="y" id={state.id} role="menu" aria-label={props.label} onKeyDown={onKeyDown}>
              <Show when={isSheet && props.title}>
                <div class="interspan-menu-title" aria-hidden="true"><span>{props.title}</span></div>
              </Show>
              <Show when={reactions().length}>
                <div class="interspan-menu-reactions" role="none">
                  <Index each={reactions()}>
                    {(row, index) => (
                      <button
                        type="button" role={row().role} tabIndex={-1} aria-label={row().name} aria-checked={row().isChecked} data-active={flag(index === active())}
                        onPointerMove={(e) => index !== active() && e.pointerType !== "touch" && setActive(index)}
                        onClick={() => row().pick(state.close)}
                      >
                        {row().icon}
                      </button>
                    )}
                  </Index>
                </div>
              </Show>
              <Index each={actions()}>
                {(row, at) => {
                  const index = at + reactions().length;
                  const item = () => row().item;
                  const shared = {
                    class: "interspan-picker-option interspan-menu-item",
                    tabIndex: -1,
                    get role() { return row().role; },
                    get "aria-checked"() { return row().isChecked; },
                    get "aria-disabled"() { return row().isDisabled || undefined; },
                    get "aria-description"() { return row().role === "menuitemradio" ? item().name : undefined; },
                    get "data-active"() { return flag(index === active()); },
                    get "data-divider"() { return flag(row().isApart && !row().heading); },
                    get "data-danger"() { return flag(item().danger); },
                    get "data-keep-nav-open"() { return flag(item().keepNavOpen); },
                    onPointerMove: (e: PointerEvent) => index !== active() && e.pointerType !== "touch" && setActive(index),
                    onClick: (e: MouseEvent) => (row().isDisabled ? e.preventDefault() : row().pick(state.close)),
                  };
                  const Content = () => (
                    <>
                      <Show when={withIcons()} fallback={<span class="interspan-picker-name">{row().name}</span>}>
                        <span class="interspan-picker-option-label">
                          <span class="interspan-picker-icon" aria-hidden="true">
                            {row().icon}
                          </span>
                          <span class="interspan-picker-name">{row().name}</span>
                        </span>
                      </Show>
                      <Show when={item().keys}>
                        {(keys) => (
                          <span class="interspan-menu-keys">
                            <For each={keys()}>{(key) => <Kbd>{key}</Kbd>}</For>
                          </span>
                        )}
                      </Show>
                      {/* A row that can carry a tick keeps its room, so a menu never widens as ticks change. */}
                      <Show when={row().isChecked !== undefined}>
                        <span class="interspan-picker-tick" data-on={flag(row().isChecked)} aria-hidden="true" />
                      </Show>
                    </>
                  );
                  return (
                    <>
                      <Show when={row().heading}>
                        <div class="interspan-menu-heading" data-divider={flag(row().isApart)} aria-hidden="true">
                          {row().heading}
                        </div>
                      </Show>
                      <Show
                        when={item().href}
                        fallback={
                          <button {...shared} type="button">
                            <Content />
                          </button>
                        }
                      >
                        {(href) => {
                          // An app switch: the app you are in ends in the tick a Picker gives what is picked; each other in the
                          // arrow that says it leaves for another app.
                          const isCurrent = () => props.current !== undefined && href() === props.current;
                          return (
                            <Anchor {...shared} href={href()} aria-current={isCurrent() ? "true" : undefined}>
                              <Content />
                              <Show when={isCurrent()} fallback={<Show when={props.current !== undefined}><span class="interspan-menu-away" aria-hidden="true">↗</span></Show>}>
                                <span class="interspan-picker-tick" aria-hidden="true" />
                              </Show>
                            </Anchor>
                          );
                        }}
                      </Show>
                    </>
                  );
                }}
              </Index>
            </div>
            <ScrollThumb axis="y" />
          </div>
        </Portal>
      )}
    </Show>
  );
}

/** What a right click found: what the menu opens over, and what it holds. */
type RightClicked = { over: HTMLElement; label: string; title?: string; items: MenuItem[] };

/**
 * A right click's menu for whatever `find` answers for under the pointer or the focus: the listeners for what wraps it all,
 * and the open menu to render beside it. ContextMenu wraps one thing; a Table asks per row.
 */
export function createRightClick(find: (target: Element) => RightClicked | null) {
  const menu = createMenuState();
  const [opened, setOpened] = createSignal<{ at: RightClicked; point: { x: number; y: number }; isSheet: boolean }>();
  let press: ReturnType<typeof setTimeout> | undefined;
  let finger: { x: number; y: number } | undefined;
  let unfill: (() => void) | undefined;
  const leave = () => {
    clearTimeout(press);
    unfill?.();
  };
  onCleanup(leave);

  const openAt = (wrap: HTMLElement, found: RightClicked, at: { x: number; y: number } | "focus", isSheet = false) => {
    // The finger is still down, and lifts over the sheet that came up under it. That picks nothing.
    if (isSheet) spendClick();
    const box = found.over.getBoundingClientRect();
    const focused = wrap.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    const from = (focused ?? found.over).getBoundingClientRect();
    setOpened({ isSheet, at: found, point: at === "focus" ? { x: from.left - box.left, y: from.bottom - box.top } : { x: at.x - box.left, y: at.y - box.top } });
    menu.setAnchor(found.over);
    menu.setOpener(focused ?? undefined);
    menu.open("first");
  };
  type On<E> = E & { currentTarget: HTMLElement; target: EventTarget };
  const listeners = {
    onContextMenu: (e: On<MouseEvent>) => {
      const found = find(e.target as Element);
      if (!found) return;
      e.preventDefault();
      clearTimeout(press);
      // The keyboard's own event follows the key handled below, and a long press's follows the timer.
      if (menu.isOpen()) return;
      const isFinger = e instanceof PointerEvent && e.pointerType === "touch";
      if (e.button === 2 || isFinger) openAt(e.currentTarget, found, { x: e.clientX, y: e.clientY }, isFinger);
    },
    onKeyDown: (e: On<KeyboardEvent>) => {
      if (e.key !== "ContextMenu" && !(e.key === "F10" && e.shiftKey)) return;
      const found = find(e.target as Element);
      if (!found) return;
      e.preventDefault();
      openAt(e.currentTarget, found, "focus");
    },
    onPointerDown: (e: On<PointerEvent>) => {
      leave();
      finger = undefined;
      if (e.pointerType !== "touch" || !e.isPrimary || (e.target as Element).closest(WRITTEN_IN)) return;
      const found = find(e.target as Element);
      if (!found) return;
      const wrap = e.currentTarget;
      const at = { x: e.clientX, y: e.clientY };
      finger = at;
      unfill = fillTouched(found.over);
      press = setTimeout(() => {
        openAt(wrap, found, at, true);
      }, LONG_PRESS);
    },
    onPointerMove: (e: PointerEvent) => {
      if (finger && hasSlipped(finger, e)) leave();
    },
    // A resting finger also lifts a link or a picture, to be dropped elsewhere.
    onDragStart: (e: DragEvent) => { if (finger) e.preventDefault(); },
    onPointerUp: leave,
    onPointerCancel: leave,
  };
  const List = () => (
    <Show when={menu.isOpen() && opened()} keyed>
      {(o) => <MenuList state={menu} items={o.at.items} label={o.at.label} point={o.point} isSheet={o.isSheet} title={o.at.title} />}
    </Show>
  );
  return { listeners, List, over: () => (menu.isOpen() ? opened()?.at.over : undefined), isSheetOpen: () => menu.isOpen() && !!opened()?.isSheet };
}

/**
 * The menu a right click opens over what it wraps: a file, a card, a chart. A long press opens it on a touch screen, and
 * Shift F10 or the Menu key from whatever in it has focus. Every action in it must also be reachable without it, such as
 * from a Menu in the row's end, since nothing on the page says it is there. For a table's rows use Table's own `menu`.
 */
export function ContextMenu(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** The name of what it acts on, over the actions where a long press opens them: the sheet may cover the thing itself. */
  title?: string;
  /** What it holds, in order. */
  items: MenuItem[];
  /** Leaves the right click to the browser, as a menu with no items does. */ disabled?: boolean;
  children: JSX.Element;
}) {
  let wrap: HTMLSpanElement | undefined;
  const { listeners, List, isSheetOpen } = createRightClick(() => {
    const over = wrap?.firstElementChild;
    return over && !props.disabled && props.items.length ? { over: over as HTMLElement, label: props.label, title: props.title, items: props.items } : null;
  });
  return (
    <>
      <span ref={(el) => (wrap = el)} class="interspan-floating-anchor" data-long-press-area={flag(!props.disabled && props.items.length > 0)} data-sheet-open={flag(isSheetOpen())} {...listeners}>
        {props.children}
      </span>
      <List />
    </>
  );
}

/**
 * A button that opens a list of actions, for a row that would otherwise hold too many buttons. Its words name the group
 * ("Export") and one arrow says it opens. Closed it is a small secondary button, so it lines up with buttons and pickers.
 */
export function Menu(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** A mark before the words. */
  icon?: JSX.Element;
  /** What it holds, in order. */
  items: MenuItem[];
  /** A row of emoji over the actions, for a message's menu. */
  reactions?: MenuReactions;
  /** small when left out. */
  size?: ButtonSize;
  /** primary when opening it is the one filled action in view, such as a site header's "Get started". plain: words with no fill, for an app's
   * bar. Not with an icon. */
  variant?: "primary" | "secondary" | "plain";
  /** The edge of the opener the list lines up with: end for a menu at the end of a row, such as a header's. */
  align?: "start" | "end";
  /** Shown, not opened. A menu with no items is held the same way. */
  disabled?: boolean;
  /** For a message's `actions`. On touch the button steps out of sight, and a finger that rests on the message opens the menu as a sheet
   * from the window's foot. A screen reader still finds the button. Rows and a sidebar's rows do this on their own.
   * As words it is the name of what the menu acts on, over the actions: the sheet may cover the thing itself. */
  longPress?: boolean | string;
} & ControlPassThroughProps) {
  const menu = createMenuState();
  const [isReacting, setReacting] = createSignal(false);
  const emojiId = createUniqueId();
  createEffect(() => {
    const anchor = menu.anchor();
    if (props.longPress && anchor) onCleanup(onLongPress(anchor, () => menu.open("first")));
  });
  return (
    <>
      <button
        {...passThrough(props)}
        {...menu.openerProps}
        disabled={props.disabled || props.items.length === 0}
        ref={(el) => {
          menu.setOpener(el);
          menu.setAnchor(el);
        }}
        type="button"
        class="interspan-button interspan-menu-opener"
        data-size={props.size ?? "small"}
        data-variant={props.icon ? "plain" : props.variant ?? "secondary"}
        data-icon-only={props.icon ? "" : undefined}
        data-long-press={flag(!!props.longPress)}
        aria-label={props.icon ? props.label : undefined}
      >
        {props.icon ? <span class="interspan-button-icon" data-side="only" aria-hidden="true">{props.icon}</span> : <>
          <span class="interspan-button-label">{props.label}</span>
          <span class="interspan-picker-arrow" aria-hidden="true" />
        </>}
      </button>
      <Show when={menu.isOpen()}>
        <MenuList state={menu} items={props.items} label={props.label} alignEnd={props.align === "end"} reactions={props.reactions} onMoreReactions={() => setReacting(true)} isSheet={!!props.longPress && isTouch()} title={typeof props.longPress === "string" ? props.longPress : undefined} />
      </Show>
      <Show when={isReacting() && menu.anchor()} keyed>
        {(anchor) => {
          const host = floatingHost(anchor, true);
          return (
            <Show when={host.container}>
              {(container) => (
                <Portal mount={container()}>
                  <EmojiPanel
                    label={say("More reactions")} groups={props.reactions?.groups ?? []} quick={props.reactions?.quick} selected={props.reactions?.selected} anchor={anchor} id={emojiId} mode={host.mode}
                    close={(restore) => {
                      setReacting(false);
                      if (restore) moveFocus(anchor);
                    }}
                    onSelect={(emoji) => {
                      setReacting(false);
                      moveFocus(anchor);
                      if (!props.reactions?.selected.includes(emoji)) props.reactions?.onChange(emoji, true);
                    }}
                  />
                </Portal>
              )}
            </Show>
          );
        }}
      </Show>
    </>
  );
}

/**
 * The app you are in, by name, and one arrow that says it opens the apps one sign-in reaches (a model's console, a
 * gateway), as an app's sidebar holds it beside the logo. In the list the app you are in carries the tick and each other
 * ends in ↗; they open in place, as one product.
 */
export function AppMenu(props: { items: { name: string; href: string }[]; current: string }) {
  const menu = createMenuState();
  const here = () => props.items.find((a) => a.href === props.current);
  return (
    <>
      <button
        {...menu.openerProps}
        ref={(el) => {
          menu.setOpener(el);
          menu.setAnchor(el);
        }}
        type="button"
        class="interspan-app-menu"
      >
        <Text as="span" size="body">
          {here()?.name}
        </Text>
        <span class="interspan-picker-arrow" aria-hidden="true" />
      </button>
      <Show when={menu.isOpen()}>
        <MenuList state={menu} items={props.items} label={say("Apps")} current={props.current} />
      </Show>
    </>
  );
}

/**
 * Who is signed in, as a row: their name or email, cut with an ellipsis when long, and one arrow that says it opens a menu
 * of what the account can do (Settings, Sign out). The menu opens above the row, as wide as it, as an app's sidebar keeps
 * it at its foot. With `href` the picture and name are a link to their own page, and the arrow alone opens the menu.
 */
export function AccountMenu(props: { name: string; href?: string; avatar?: { src?: string; presence?: Presence }; tag?: NameTag; items: MenuAction[] }) {
  const menu = createMenuState();
  const who = () => (
    <>
      <Show when={props.avatar}>{(avatar) => <span class="interspan-nav-icon" aria-hidden="true"><Avatar name={props.name} {...avatar()} /></span>}</Show>
      <span class="interspan-account-name">{props.name}</span>
      <AfterName tag={props.tag} />
    </>
  );
  return (
    <>
      <Show
        when={props.href}
        fallback={
          <button
            {...menu.openerProps}
            disabled={props.items.length === 0}
            ref={(el) => {
              menu.setOpener(el);
              menu.setAnchor(el);
            }}
            type="button"
            class="interspan-account"
          >
            {who()}
            <span class="interspan-picker-arrow" aria-hidden="true" />
          </button>
        }
      >
        {(href) => (
          <div ref={(el) => menu.setAnchor(el)} class="interspan-account-row">
            <Anchor href={href()} class="interspan-account" onClick={() => menu.close(false)}>{who()}</Anchor>
            <Show when={props.items.length}>
              <button {...menu.openerProps} ref={(el) => menu.setOpener(el)} type="button" class="interspan-account-more" aria-label={say("Account")}>
                <span class="interspan-picker-arrow" aria-hidden="true" />
              </button>
            </Show>
          </div>
        )}
      </Show>
      <Show when={menu.isOpen()}>
        <MenuList state={menu} items={props.items} label={say("Account")} side="top" />
      </Show>
    </>
  );
}

/** The main action: a press, a link, or `copy`, which copies the text and says "Copied" for a moment in its own width. */
type SplitMain = { onClick: () => void; href?: never; copy?: never } | { href: string; onClick?: never; copy?: never } | {
  /** What a press copies. */
  copy: string;
  onClick?: never;
  href?: never;
};

/**
 * One action and its close relatives: the main action as a button, joined to a square button that opens the others
 * ("Copy page", then View as Markdown, Open in Claude). Two buttons, two focus stops; `label` names the opener for a screen
 * reader ("More ways to copy"). The menu opens under both, as wide as both at least, its end on the opener's end.
 */
export function SplitButton(props: SplitMain & {
  children: JSX.Element;
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What it holds, in order. */
  items: MenuItem[];
  /** small when left out. */
  size?: ButtonSize;
  /** Holds both buttons. */ disabled?: boolean;
}) {
  const menu = createMenuState();
  const size = () => props.size ?? "small";
  const [copied, copy] = createCopy(() => props.copy ?? "");
  const Main = () => (
    <Show when={props.copy !== undefined} fallback={<span class="interspan-button-label">{props.children}</span>}>
      <CopyLabel isCopied={copied()}>{props.children}</CopyLabel>
    </Show>
  );
  return (
    <span ref={menu.setAnchor} class="interspan-split" data-size={size()}>
      <Show
        when={props.disabled ? undefined : props.href}
        fallback={
          <button type="button" class="interspan-button" data-size={size()} data-variant="secondary" disabled={props.disabled} onClick={() => (props.copy !== undefined ? copy() : props.onClick?.())}>
            <Main />
          </button>
        }
      >
        {(href) => (
          <Anchor class="interspan-button" data-size={size()} data-variant="secondary" href={href()}>
            <Main />
          </Anchor>
        )}
      </Show>
      <button
        {...menu.openerProps}
        disabled={props.disabled || props.items.length === 0}
        ref={menu.setOpener}
        type="button"
        class="interspan-button interspan-split-opener"
        data-size={size()}
        data-variant="secondary"
        aria-label={props.label}
      >
        <span class="interspan-picker-arrow" aria-hidden="true" />
      </button>
      <Show when={menu.isOpen()}>
        <MenuList state={menu} items={props.items} label={props.label} alignEnd />
      </Show>
    </span>
  );
}
