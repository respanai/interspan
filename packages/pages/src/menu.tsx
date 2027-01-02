"use client";
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type DragEvent, type KeyboardEvent, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { flag, passThrough, type ControlPassThroughProps } from "./flag";
import { EmojiPanel, type EmojiChoice, type EmojiGroup } from "./emoji-picker";
import { floatingHost, usePlacement } from "./float";
import { Avatar, type Presence } from "./avatar";
import { AfterName, type NameTag } from "./badge";
import { Anchor } from "./link";
import type { ButtonSize } from "./button";
import { Kbd } from "./kbd";
import { moveFocus } from "./keyboard";
import { fillTouched, hasSlipped, isTouch, LONG_PRESS, onLongPress, raiseSheet, spendClick, WRITTEN_IN } from "./long-press";
import { CopyLabel, useCopy } from "./copy-button";
import { spendPress } from "./press";
import { readingKey } from "./tab-stops";
import { ScrollThumb } from "./scroll-thumb";
import { Text } from "./text";
import { say } from "./words";

type Shared = {
  name: string;
  icon?: ReactNode;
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

export type MenuOption = { value: string; label: string; icon?: ReactNode; disabled?: boolean };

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
  name: string;
  icon?: ReactNode;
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

const MORE_REACTIONS = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>;

/** The row of reactions reads as the menu's first rows, so the same keys reach them. */
function reactionsOf(reactions: MenuReactions | undefined, more: () => void): MenuRow[] {
  if (!reactions) return [];
  const row = (name: string, icon: ReactNode, pick: () => void, isChecked?: boolean): MenuRow => ({
    name, icon, isChecked, role: isChecked === undefined ? "menuitem" : "menuitemcheckbox", isDisabled: false, isApart: false, item: { name, onSelect: pick },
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
    row(say("More reactions"), MORE_REACTIONS, more),
  ];
}

/** Whether the menu is open and where its keys start: the part the opener and the list share. */
function useMenuState() {
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [start, setStart] = useState<"first" | "last">("first");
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
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? id : undefined,
    "data-open": flag(isOpen),
    onClick: () => (isOpen ? close(false) : open("first")),
    onKeyDown: (e: KeyboardEvent) => {
      if (isOpen) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open(e.key === "ArrowUp" ? "last" : "first");
      }
    },
  };
  return { id, anchor, setAnchor, setOpener, isOpen, start, open, close, openerProps };
}

type MenuState = ReturnType<typeof useMenuState>;

/**
 * The open list every menu uses: the one raised surface everything that opens over the page shares (Picker, the date
 * panel), its rows a small control high. Focus moves into the rows, so a screen reader names each one: arrows move, Home
 * and End jump, a letter goes to the next row that starts with it, Enter or Space picks, Escape closes and gives focus
 * back, Tab closes and moves on. A disabled row is reached, so it is read out, and does nothing.
 * It is made when the menu opens and gone when it closes.
 */
function MenuList(props: { state: MenuState; items: MenuItem[]; label: string; alignEnd?: boolean; side?: "top" | "bottom"; current?: string; point?: { x: number; y: number }; reactions?: MenuReactions; onMoreReactions?: () => void; isSheet?: boolean; title?: string }) {
  const { state, point, isSheet } = props;
  const reactions = reactionsOf(props.reactions, () => props.onMoreReactions?.());
  const actions = rowsOf(props.items);
  const rows = [...reactions, ...actions];
  const withIcons = actions.some((row) => row.icon);
  const withTicks = actions.some((row) => row.isChecked !== undefined);
  const [active, setActive] = useState(state.start === "last" ? rows.length - 1 : 0);
  const panel = usePlacement(!isSheet, state.anchor, props.side ?? "bottom", !point, props.alignEnd, point);
  useLayoutEffect(() => {
    if (isSheet && panel.current) return raiseSheet(panel.current, () => state.close(false), state.anchor);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- raised once, when it opens
  }, []);
  // The row that is active has focus, so the keys and a screen reader are always on the same row.
  useEffect(() => {
    const row = panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]')[active];
    // A sheet stands where the keyboard would be, so it takes the focus and the keyboard goes.
    if (isSheet) row?.focus({ preventScroll: true });
    else moveFocus(row);
    row?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active, panel, isSheet]);
  // A press anywhere else closes it. For a right click's menu that is a press on what it opened over, too.
  useEffect(() => {
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if ((!point && state.anchor?.contains(target)) || panel.current?.contains(target)) return;
      spendPress(e);
      // Beside a sheet a press only closes it: what is there is under its veil.
      if (isSheet) spendClick();
      state.close(false);
    };
    addEventListener("pointerdown", onPress, true);
    return () => removeEventListener("pointerdown", onPress, true);
  });
  // Its last row can go while it is open, and an empty panel would hold no key.
  const isEmpty = rows.length === 0;
  useEffect(() => {
    if (isEmpty) state.close(true);
  });
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = (to: number) => {
      e.preventDefault();
      setActive((to + rows.length) % rows.length);
    };
    // The reactions stand side by side: Left and Right go along them, Up and Down past them.
    const isReaction = active < reactions.length;
    const along = isReaction ? { ArrowRight: 1, ArrowLeft: -1 }[readingKey(e)] : undefined;
    if (along) {
      e.preventDefault();
      setActive((active + along + reactions.length) % reactions.length);
    } else if (isReaction && e.key === "ArrowDown" && actions.length) move(reactions.length);
    else if (e.key === "ArrowUp" && reactions.length && active === reactions.length) move(0);
    else if (isReaction && e.key === "ArrowUp") move(rows.length - 1);
    else if (e.key === "ArrowDown") move(active + 1);
    else if (e.key === "ArrowUp") move(active - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(rows.length - 1);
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
      const next = rows.findIndex((_, i) => rows[(active + 1 + i) % rows.length]?.name.toLowerCase().startsWith(letter));
      if (next >= 0) move(active + 1 + next);
    }
  };
  const { mode, container } = floatingHost(state.anchor, true);
  if (!container) return null;
  return createPortal(
    // A press in the menu is not a press on the row it opened from, though React hands it on.
    <div ref={panel} popover="manual" className="interspan interspan-picker-panel" data-sheet={flag(!!isSheet)} data-mode={mode} onClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
      <div className="interspan-picker-list interspan-scroll" data-axis="y" id={state.id} role="menu" aria-label={props.label} onKeyDown={onKeyDown}>
        {isSheet && props.title ? <div className="interspan-menu-title" aria-hidden="true"><span>{props.title}</span></div> : null}
        {reactions.length ? (
          <div className="interspan-menu-reactions" role="none">
            {reactions.map((row, index) => (
              <button
                key={index} type="button" role={row.role} tabIndex={-1} aria-label={row.name} aria-checked={row.isChecked} data-active={flag(index === active)}
                onPointerMove={(e) => index !== active && e.pointerType !== "touch" && setActive(index)}
                onClick={() => row.pick(state.close)}
              >
                {row.icon}
              </button>
            ))}
          </div>
        ) : null}
        {actions.map((row, at) => {
          const index = at + reactions.length;
          const { item } = row;
          // An app switch: the app you are in ends in the tick a Picker gives what is picked; each other in the arrow that says
          // it leaves for another app.
          const isCurrent = props.current !== undefined && item.href === props.current;
          const shared = {
            className: "interspan-picker-option interspan-menu-item",
            role: row.role,
            tabIndex: -1,
            "aria-checked": row.isChecked,
            "aria-disabled": row.isDisabled || undefined,
            "aria-description": row.role === "menuitemradio" ? item.name : undefined,
            "data-active": flag(index === active),
            "data-divider": flag(row.isApart && !row.heading),
            "data-danger": flag(item.danger),
            "data-keep-nav-open": flag(item.keepNavOpen),
            onPointerMove: (e: ReactPointerEvent) => index !== active && e.pointerType !== "touch" && setActive(index),
            onClick: (e: MouseEvent) => (row.isDisabled ? e.preventDefault() : row.pick(state.close)),
          };
          const content = (
            <>
              {withIcons ? (
                <span className="interspan-picker-option-label">
                  <span className="interspan-picker-icon" aria-hidden="true">
                    {row.icon}
                  </span>
                  <span className="interspan-picker-name">{row.name}</span>
                </span>
              ) : (
                <span className="interspan-picker-name">{row.name}</span>
              )}
              {item.keys ? (
                <span className="interspan-menu-keys">
                  {item.keys.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </span>
              ) : null}
              {/* With a tick anywhere, the rows that can carry one keep its room, so a menu never widens as ticks change. */}
              {withTicks && row.isChecked !== undefined ? <span className="interspan-picker-tick" data-on={flag(row.isChecked)} aria-hidden="true" /> : null}
            </>
          );
          const line = item.href ? (
            <Anchor {...shared} href={item.href} aria-current={isCurrent ? "true" : undefined}>
              {content}
              {isCurrent ? <span className="interspan-picker-tick" aria-hidden="true" /> : props.current !== undefined ? <span className="interspan-menu-away" aria-hidden="true">↗</span> : null}
            </Anchor>
          ) : (
            <button {...shared} type="button">
              {content}
            </button>
          );
          return (
            <Fragment key={index}>
              {row.heading ? (
                <div className="interspan-menu-heading" data-divider={flag(row.isApart)} aria-hidden="true">
                  {row.heading}
                </div>
              ) : null}
              {line}
            </Fragment>
          );
        })}
      </div>
      <ScrollThumb axis="y" />
    </div>,
    container,
  );
}

/** What a right click found: what the menu opens over, and what it holds. */
type RightClicked = { over: HTMLElement; label: string; title?: string; items: MenuItem[] };

/**
 * A right click's menu for whatever `find` answers for under the pointer or the focus: the listeners for what wraps it all,
 * and the open menu to render beside it. ContextMenu wraps one thing; a Table asks per row.
 */
export function useRightClick(find: (target: Element) => RightClicked | null) {
  const menu = useMenuState();
  const [opened, setOpened] = useState<{ at: RightClicked; point: { x: number; y: number }; isSheet: boolean } | null>(null);
  const press = useRef<ReturnType<typeof setTimeout>>(undefined);
  const finger = useRef<{ x: number; y: number }>(undefined);
  const unfill = useRef<() => void>(undefined);
  const leave = () => {
    clearTimeout(press.current);
    unfill.current?.();
  };
  useEffect(() => leave, []);

  const openAt = (wrap: HTMLElement, found: RightClicked, at: { x: number; y: number } | "focus", isSheet = false) => {
    // The finger is still down, and lifts over the sheet that came up under it. That picks nothing.
    if (isSheet) spendClick();
    const box = found.over.getBoundingClientRect();
    const focused = wrap.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    const from = (focused ?? found.over).getBoundingClientRect();
    setOpened({ isSheet, at: found, point: at === "focus" ? { x: from.left - box.left, y: from.bottom - box.top } : { x: at.x - box.left, y: at.y - box.top } });
    menu.setAnchor(found.over);
    menu.setOpener(focused);
    menu.open("first");
  };
  const listeners = {
    onContextMenu: (e: MouseEvent<HTMLElement>) => {
      const found = find(e.target as Element);
      if (!found) return;
      e.preventDefault();
      clearTimeout(press.current);
      // The keyboard's own event follows the key handled below, and a long press's follows the timer.
      if (menu.isOpen) return;
      const isFinger = e.nativeEvent instanceof globalThis.PointerEvent && e.nativeEvent.pointerType === "touch";
      if (e.nativeEvent.button === 2 || isFinger) openAt(e.currentTarget, found, { x: e.clientX, y: e.clientY }, isFinger);
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key !== "ContextMenu" && !(e.key === "F10" && e.shiftKey)) return;
      const found = find(e.target as Element);
      if (!found) return;
      e.preventDefault();
      openAt(e.currentTarget, found, "focus");
    },
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      leave();
      finger.current = undefined;
      if (e.pointerType !== "touch" || !e.isPrimary || (e.target as Element).closest(WRITTEN_IN)) return;
      const found = find(e.target as Element);
      if (!found) return;
      const wrap = e.currentTarget;
      const at = { x: e.clientX, y: e.clientY };
      finger.current = at;
      unfill.current = fillTouched(found.over);
      press.current = setTimeout(() => {
        openAt(wrap, found, at, true);
      }, LONG_PRESS);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (finger.current && hasSlipped(finger.current, e)) leave();
    },
    // A resting finger also lifts a link or a picture, to be dropped elsewhere.
    onDragStart: (e: DragEvent<HTMLElement>) => finger.current && e.preventDefault(),
    onPointerUp: leave,
    onPointerCancel: leave,
  };
  const list =
    menu.isOpen && opened ? <MenuList key={`${opened.point.x} ${opened.point.y}`} state={menu} items={opened.at.items} label={opened.at.label} point={opened.point} isSheet={opened.isSheet} title={opened.at.title} /> : null;
  return { listeners, list, over: menu.isOpen ? opened?.at.over : undefined, isSheetOpen: menu.isOpen && !!opened?.isSheet };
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
  children: ReactNode;
}) {
  const wrap = useRef<HTMLSpanElement>(null);
  const { listeners, list, isSheetOpen } = useRightClick(() => {
    const over = wrap.current?.firstElementChild;
    return over && !props.disabled && props.items.length ? { over: over as HTMLElement, label: props.label, title: props.title, items: props.items } : null;
  });
  return (
    <>
      <span ref={wrap} className="interspan-floating-anchor" data-long-press-area={flag(!props.disabled && props.items.length > 0)} data-sheet-open={flag(isSheetOpen)} {...listeners}>
        {props.children}
      </span>
      {list}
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
  icon?: ReactNode;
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
  const menu = useMenuState();
  const { reactions, longPress } = props;
  const { anchor, open } = menu;
  const isPressed = !!longPress;
  const openNow = useRef(open);
  useEffect(() => {
    openNow.current = open;
  });
  useEffect(() => {
    if (isPressed && anchor) return onLongPress(anchor, () => openNow.current("first"));
  }, [isPressed, anchor]);
  const [isReacting, setReacting] = useState(false);
  const emojiId = useId();
  const host = floatingHost(menu.anchor, isReacting);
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
        className="interspan-button interspan-menu-opener"
        data-size={props.size ?? "small"}
        data-variant={props.icon ? "plain" : props.variant ?? "secondary"}
        data-icon-only={props.icon ? "" : undefined}
        data-long-press={flag(!!longPress)}
        aria-label={props.icon ? props.label : undefined}
      >
        {props.icon ? <span className="interspan-button-icon" data-side="only" aria-hidden="true">{props.icon}</span> : <>
          <span className="interspan-button-label">{props.label}</span>
          <span className="interspan-picker-arrow" aria-hidden="true" />
        </>}
      </button>
      {menu.isOpen ? <MenuList state={menu} items={props.items} label={props.label} alignEnd={props.align === "end"} reactions={reactions} onMoreReactions={() => setReacting(true)} isSheet={!!longPress && isTouch()} title={typeof longPress === "string" ? longPress : undefined} /> : null}
      {reactions && isReacting && menu.anchor && host.container ? createPortal(
        <EmojiPanel
          label={say("More reactions")} groups={reactions.groups} quick={reactions.quick} selected={reactions.selected} anchor={menu.anchor} id={emojiId} mode={host.mode}
          close={(restore) => {
            setReacting(false);
            if (restore) moveFocus(menu.anchor);
          }}
          onSelect={(emoji) => {
            setReacting(false);
            moveFocus(menu.anchor);
            if (!reactions.selected.includes(emoji)) reactions.onChange(emoji, true);
          }}
        />,
        host.container,
      ) : null}
    </>
  );
}

/**
 * Who is signed in, as a row: their name or email, cut with an ellipsis when long, and one arrow that says it opens a menu
 * of what the account can do (Settings, Sign out). The menu opens above the row, as wide as it, as an app's sidebar keeps
 * it at its foot. With `href` the picture and name are a link to their own page, and the arrow alone opens the menu.
 */
export function AccountMenu(props: { name: string; href?: string; avatar?: { src?: string; presence?: Presence }; tag?: NameTag; items: MenuAction[] }) {
  const menu = useMenuState();
  const who = (
    <>
      {props.avatar ? <span className="interspan-nav-icon" aria-hidden="true"><Avatar name={props.name} {...props.avatar} /></span> : null}
      <span className="interspan-account-name">{props.name}</span>
      <AfterName tag={props.tag} />
    </>
  );
  const list = menu.isOpen ? <MenuList state={menu} items={props.items} label={say("Account")} side="top" /> : null;
  if (props.href) {
    return (
      <>
        <div ref={(el) => menu.setAnchor(el)} className="interspan-account-row">
          <Anchor href={props.href} className="interspan-account" onClick={() => menu.close(false)}>{who}</Anchor>
          {props.items.length ? (
            <button {...menu.openerProps} ref={(el) => menu.setOpener(el)} type="button" className="interspan-account-more" aria-label={say("Account")}>
              <span className="interspan-picker-arrow" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {list}
      </>
    );
  }
  return (
    <>
      <button
        {...menu.openerProps}
        disabled={props.items.length === 0}
        ref={(el) => {
          menu.setOpener(el);
          menu.setAnchor(el);
        }}
        type="button"
        className="interspan-account"
      >
        {who}
        <span className="interspan-picker-arrow" aria-hidden="true" />
      </button>
      {list}
    </>
  );
}

/**
 * The app you are in, by name, and one arrow that says it opens the apps one sign-in reaches (a model's console, a
 * gateway), as an app's sidebar holds it beside the logo. In the list the app you are in carries the tick and each other
 * ends in ↗; they open in place, as one product.
 */
export function AppMenu(props: { items: { name: string; href: string }[]; current: string }) {
  const menu = useMenuState();
  const here = props.items.find((a) => a.href === props.current);
  return (
    <>
      <button
        {...menu.openerProps}
        ref={(el) => {
          menu.setOpener(el);
          menu.setAnchor(el);
        }}
        type="button"
        className="interspan-app-menu"
      >
        <Text as="span" size="body">
          {here?.name}
        </Text>
        <span className="interspan-picker-arrow" aria-hidden="true" />
      </button>
      {menu.isOpen ? <MenuList state={menu} items={props.items} label={say("Apps")} current={props.current} /> : null}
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
  children: ReactNode;
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What it holds, in order. */
  items: MenuItem[];
  /** small when left out. */
  size?: ButtonSize;
  /** Holds both buttons. */ disabled?: boolean;
}) {
  const menu = useMenuState();
  const size = props.size ?? "small";
  const [copied, copy] = useCopy(props.copy ?? "");
  const main = props.copy !== undefined ? <CopyLabel isCopied={copied}>{props.children}</CopyLabel> : <span className="interspan-button-label">{props.children}</span>;
  return (
    <span ref={(el) => menu.setAnchor(el)} className="interspan-split" data-size={size}>
      {props.href !== undefined && !props.disabled ? (
        <Anchor className="interspan-button" data-size={size} data-variant="secondary" href={props.href}>
          {main}
        </Anchor>
      ) : (
        <button type="button" className="interspan-button" data-size={size} data-variant="secondary" disabled={props.disabled} onClick={props.copy !== undefined ? copy : props.onClick}>
          {main}
        </button>
      )}
      <button {...menu.openerProps} disabled={props.disabled || props.items.length === 0} ref={(el) => menu.setOpener(el)} type="button" className="interspan-button interspan-split-opener" data-size={size} data-variant="secondary" aria-label={props.label}>
        <span className="interspan-picker-arrow" aria-hidden="true" />
      </button>
      {menu.isOpen ? <MenuList state={menu} items={props.items} label={props.label} alignEnd /> : null}
    </span>
  );
}
