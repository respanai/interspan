"use client";
import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { flag } from "./flag";
import { floatingHost, usePlacement } from "./float";
import { Anchor } from "./link";
import type { ButtonSize } from "./button";
import { CopyLabel, useCopy } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";
import { Text } from "./text";

/** An action in a menu: a place with `href`, with `onSelect` something done here ("Copy as Markdown"), or with `form` the
 * id of a form on the page that it submits, such as Sign out posting to the server. */
export type MenuItem = {
  icon?: ReactNode;
  /** Start a new group when this row follows another group. */
  group?: string;
  danger?: boolean;
  /** Keep the surrounding mobile navigation open for an action inside it. */
  keepNavOpen?: boolean;
} & (
  | { name: string; href: string; onSelect?: never; form?: never }
  | { name: string; onSelect: () => void; href?: never; form?: never }
  | { name: string; form: string; href?: never; onSelect?: never });

/** Whether the menu is open and where its keys start: the part the opener and the list share. */
function useMenuState(items: MenuItem[]) {
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [start, setStart] = useState(0);
  const open = (at: number) => {
    setStart(at);
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    setIsOpen(false);
    if (isReturningFocus) opener?.focus({ preventScroll: true });
  };
  const openerProps = {
    "aria-haspopup": "menu" as const,
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? id : undefined,
    "data-open": flag(isOpen),
    onClick: () => (isOpen ? close(false) : open(0)),
    onKeyDown: (e: KeyboardEvent) => {
      if (isOpen) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open(e.key === "ArrowUp" ? items.length - 1 : 0);
      }
    },
  };
  return { id, anchor, setAnchor, setOpener, isOpen, start, close, openerProps };
}

type MenuState = ReturnType<typeof useMenuState>;

/**
 * The open list both Menu and SplitButton use: the one raised surface everything that opens over the page shares (Picker,
 * the date panel), its rows a small control high. Focus moves into the rows, so a screen reader names each one:
 * arrows move, Home and End jump, Enter or Space picks, Escape closes and gives focus back, Tab closes and moves on.
 * It is made when the menu opens and gone when it closes.
 */
function MenuList(props: { state: MenuState; items: MenuItem[]; label: string; alignEnd?: boolean; side?: "top" | "bottom"; current?: string }) {
  const { state, items } = props;
  const withIcons = items.some(item => item.icon);
  const [active, setActive] = useState(state.start);
  const panel = usePlacement(true, state.anchor, props.side ?? "bottom", true, props.alignEnd);
  // The row that is active has focus, so the keys and a screen reader are always on the same row.
  useEffect(() => {
    const row = panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]')[active];
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active, panel]);
  // A press anywhere else closes it.
  useEffect(() => {
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!state.anchor?.contains(target) && !panel.current?.contains(target)) state.close(false);
    };
    addEventListener("pointerdown", onPress, true);
    return () => removeEventListener("pointerdown", onPress, true);
  });
  const pick = (item: MenuItem) => {
    state.close(!item.href);
    item.onSelect?.();
    if (item.form) (document.getElementById(item.form) as HTMLFormElement | null)?.requestSubmit();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = (to: number) => {
      e.preventDefault();
      setActive((to + items.length) % items.length);
    };
    if (e.key === "ArrowDown") move(active + 1);
    else if (e.key === "ArrowUp") move(active - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(items.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      state.close(true);
    } else if (e.key === "Tab") state.close(false);
  };
  const { mode, container } = floatingHost(state.anchor, true);
  if (!container) return null;
  return createPortal(
    <div ref={panel} popover="manual" className="interspan interspan-picker-panel" data-mode={mode}>
      <div className="interspan-picker-list interspan-scroll" data-axis="y" id={state.id} role="menu" aria-label={props.label} onKeyDown={onKeyDown}>
        {items.map((item, index) => {
          const shared = {
            className: "interspan-picker-option interspan-menu-item",
            role: "menuitem",
            tabIndex: -1,
            "data-active": flag(index === active),
            "data-divider": flag(index > 0 && item.group !== items[index - 1]?.group),
            "data-danger": flag(item.danger),
            "data-keep-nav-open": flag(item.keepNavOpen),
            onPointerMove: () => index !== active && setActive(index),
            onClick: () => pick(item),
          };
          // An app switch: the app you are in ends in the tick a Picker gives what is picked; each other in the arrow that says
          // it leaves for another app.
          const isCurrent = props.current !== undefined && item.href === props.current;
          const content = withIcons ? <span className="interspan-picker-option-label">
            <span className="interspan-picker-icon" aria-hidden="true">{item.icon}</span>{item.name}
          </span> : item.name;
          return item.href ? (
            <Anchor key={item.name} {...shared} href={item.href} aria-current={isCurrent ? "true" : undefined}>
              {content}
              {isCurrent ? <span className="interspan-picker-tick" aria-hidden="true" /> : props.current !== undefined ? <span className="interspan-menu-away" aria-hidden="true">↗</span> : null}
            </Anchor>
          ) : (
            <button key={item.name} {...shared} type="button">
              {content}
            </button>
          );
        })}
      </div>
      <ScrollThumb axis="y" />
    </div>,
    container,
  );
}

/**
 * A button that opens a list of actions, for a row that would otherwise hold too many buttons. Its words name the group
 * ("Export") and one arrow says it opens. Closed it is a small secondary button, so it lines up with buttons and pickers.
 */
export function Menu(props: {
  label: string;
  icon?: ReactNode;
  items: MenuItem[];
  size?: ButtonSize;
  /** primary when opening it is the one filled action in view, such as a site header's "Get started". Not with an icon. */
  variant?: "primary" | "secondary";
  /** The edge of the opener the list lines up with: end for a menu at the end of a row, such as a header's. */
  align?: "start" | "end";
}) {
  const menu = useMenuState(props.items);
  return (
    <>
      <button
        {...menu.openerProps}
        ref={(el) => {
          menu.setOpener(el);
          menu.setAnchor(el);
        }}
        type="button"
        className="interspan-button interspan-menu-opener"
        data-size={props.size ?? "small"}
        data-variant={props.icon ? "plain" : props.variant ?? "secondary"}
        data-icon-only={props.icon ? "" : undefined}
        aria-label={props.icon ? props.label : undefined}
      >
        {props.icon ? <span className="interspan-button-icon" data-side="only" aria-hidden="true">{props.icon}</span> : <>
          <span className="interspan-button-label">{props.label}</span>
          <span className="interspan-picker-arrow" aria-hidden="true" />
        </>}
      </button>
      {menu.isOpen ? <MenuList state={menu} items={props.items} label={props.label} alignEnd={props.align === "end"} /> : null}
    </>
  );
}

/**
 * Who is signed in, as a row: their name or email, cut with an ellipsis when long, and one arrow that says it opens a menu
 * of what the account can do (Settings, Sign out). The menu opens above the row, as wide as it, as an app's sidebar keeps
 * it at its foot.
 */
export function AccountMenu(props: { name: string; items: MenuItem[] }) {
  const menu = useMenuState(props.items);
  return (
    <>
      <button
        {...menu.openerProps}
        ref={(el) => {
          menu.setOpener(el);
          menu.setAnchor(el);
        }}
        type="button"
        className="interspan-account"
      >
        <span className="interspan-account-name">{props.name}</span>
        <span className="interspan-picker-arrow" aria-hidden="true" />
      </button>
      {menu.isOpen ? <MenuList state={menu} items={props.items} label="Account" side="top" /> : null}
    </>
  );
}

/**
 * The app you are in, by name, and one arrow that says it opens the apps one sign-in reaches (a model's console, a
 * gateway), as an app's sidebar holds it beside the logo. In the list the app you are in carries the tick and each other
 * ends in ↗; they open in place, as one product.
 */
export function AppMenu(props: { items: { name: string; href: string }[]; current: string }) {
  const menu = useMenuState(props.items);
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
      {menu.isOpen ? <MenuList state={menu} items={props.items} label="Apps" current={props.current} /> : null}
    </>
  );
}

/** The main action: a press, a link, or `copy`, which copies the text and says "Copied" for a moment in its own width. */
type SplitMain = { onClick: () => void; href?: never; copy?: never } | { href: string; onClick?: never; copy?: never } | { copy: string; onClick?: never; href?: never };

/**
 * One action and its close relatives: the main action as a button, joined to a square button that opens the others
 * ("Copy page", then View as Markdown, Open in Claude). Two buttons, two focus stops; `label` names the opener for a screen
 * reader ("More ways to copy"). The menu opens under both, as wide as both at least, its end on the opener's end.
 */
export function SplitButton(props: SplitMain & { children: ReactNode; label: string; items: MenuItem[]; size?: ButtonSize }) {
  const menu = useMenuState(props.items);
  const size = props.size ?? "small";
  const [copied, copy] = useCopy(props.copy ?? "");
  const main = props.copy !== undefined ? <CopyLabel isCopied={copied}>{props.children}</CopyLabel> : <span className="interspan-button-label">{props.children}</span>;
  return (
    <span ref={(el) => menu.setAnchor(el)} className="interspan-split" data-size={size}>
      {props.href !== undefined ? (
        <Anchor className="interspan-button" data-size={size} data-variant="secondary" href={props.href}>
          {main}
        </Anchor>
      ) : (
        <button type="button" className="interspan-button" data-size={size} data-variant="secondary" onClick={props.copy !== undefined ? copy : props.onClick}>
          {main}
        </button>
      )}
      <button {...menu.openerProps} ref={(el) => menu.setOpener(el)} type="button" className="interspan-button interspan-split-opener" data-size={size} data-variant="secondary" aria-label={props.label}>
        <span className="interspan-picker-arrow" aria-hidden="true" />
      </button>
      {menu.isOpen ? <MenuList state={menu} items={props.items} label={props.label} alignEnd /> : null}
    </span>
  );
}
