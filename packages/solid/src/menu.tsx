import { createEffect, createSignal, createUniqueId, For, onCleanup, Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import { flag } from "./flag";
import { createPlacement, floatingHost } from "./float";
import { Anchor } from "./link";
import type { ButtonSize } from "./button";
import { CopyLabel, createCopy } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";
import { Text } from "./text";

/** An action in a menu: a place with `href`, or with `onSelect` something done here ("Copy as Markdown"). */
export type MenuItem = {
  icon?: JSX.Element;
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
function createMenuState(items: () => MenuItem[]) {
  const id = createUniqueId();
  const [anchor, setAnchor] = createSignal<HTMLElement>();
  let opener: HTMLButtonElement | undefined;
  const setOpener = (el: HTMLButtonElement) => (opener = el);
  const [isOpen, setIsOpen] = createSignal(false);
  const [start, setStart] = createSignal(0);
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
    get "aria-expanded"() { return isOpen(); },
    get "aria-controls"() { return isOpen() ? id : undefined; },
    get "data-open"() { return flag(isOpen()); },
    onClick: () => (isOpen() ? close(false) : open(0)),
    onKeyDown: (e: KeyboardEvent) => {
      if (isOpen()) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open(e.key === "ArrowUp" ? items().length - 1 : 0);
      }
    },
  };
  return { id, anchor, setAnchor, setOpener, isOpen, start, close, openerProps };
}

type MenuState = ReturnType<typeof createMenuState>;

/**
 * The open list both Menu and SplitButton use: the one raised surface everything that opens over the page shares (Picker,
 * the date panel), its rows a small control high. Focus moves into the rows, so a screen reader names each one:
 * arrows move, Home and End jump, Enter or Space picks, Escape closes and gives focus back, Tab closes and moves on.
 * It is made when the menu opens and gone when it closes.
 */
function MenuList(props: { state: MenuState; items: MenuItem[]; label: string; alignEnd?: boolean; side?: "top" | "bottom"; current?: string }) {
  const state = props.state;
  const [active, setActive] = createSignal(state.start());
  const [panel, setPanel] = createPlacement(() => true, state.anchor, props.side ?? "bottom", true, props.alignEnd);
  // The row that is active has focus, so the keys and a screen reader are always on the same row.
  createEffect(() => {
    const row = panel()?.querySelectorAll<HTMLElement>('[role="menuitem"]')[active()];
    row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
  // A press anywhere else closes it.
  const onPress = (e: PointerEvent) => {
    const target = e.target as Node;
    if (!state.anchor()?.contains(target) && !panel()?.contains(target)) state.close(false);
  };
  addEventListener("pointerdown", onPress, true);
  onCleanup(() => removeEventListener("pointerdown", onPress, true));
  const pick = (item: MenuItem) => {
    state.close(!item.href);
    item.onSelect?.();
    if (item.form) (document.getElementById(item.form) as HTMLFormElement | null)?.requestSubmit();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const count = props.items.length;
    const move = (to: number) => {
      e.preventDefault();
      setActive((to + count) % count);
    };
    if (e.key === "ArrowDown") move(active() + 1);
    else if (e.key === "ArrowUp") move(active() - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(count - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      state.close(true);
    } else if (e.key === "Tab") state.close(false);
  };
  const host = () => floatingHost(state.anchor(), true);
  const withIcons = () => props.items.some(item => item.icon);
  return (
    <Show when={host().container}>
      {(container) => (
        <Portal mount={container()}>
          <div ref={setPanel} popover="manual" class="interspan interspan-picker-panel" data-mode={host().mode}>
            <div class="interspan-picker-list interspan-scroll" data-axis="y" id={state.id} role="menu" aria-label={props.label} onKeyDown={onKeyDown}>
              <For each={props.items}>
                {(item, index) => {
                  const shared = {
                    class: "interspan-picker-option interspan-menu-item",
                    role: "menuitem" as const,
                    tabIndex: -1,
                    get "data-active"() { return flag(index() === active()); },
                    get "data-divider"() { return flag(index() > 0 && item.group !== props.items[index() - 1]?.group); },
                    get "data-danger"() { return flag(item.danger); },
                    get "data-keep-nav-open"() { return flag(item.keepNavOpen); },
                    onPointerMove: () => index() !== active() && setActive(index()),
                    onClick: () => pick(item),
                  };
                  const content = () => withIcons() ? <span class="interspan-picker-option-label">
                    <span class="interspan-picker-icon" aria-hidden="true">{item.icon}</span>{item.name}
                  </span> : item.name;
                  return (
                    <Show when={item.href} fallback={<button {...shared} type="button">{content()}</button>}>
                      {(href) => {
                        // An app switch: the app you are in ends in the tick a Picker gives what is picked; each other in the
                        // arrow that says it leaves for another app.
                        const isCurrent = () => props.current !== undefined && href() === props.current;
                        return (
                          <Anchor {...shared} href={href()} aria-current={isCurrent() ? "true" : undefined}>
                            {content()}
                            <Show when={isCurrent()} fallback={<Show when={props.current !== undefined}><span class="interspan-menu-away" aria-hidden="true">↗</span></Show>}>
                              <span class="interspan-picker-tick" aria-hidden="true" />
                            </Show>
                          </Anchor>
                        );
                      }}
                    </Show>
                  );
                }}
              </For>
            </div>
            <ScrollThumb axis="y" />
          </div>
        </Portal>
      )}
    </Show>
  );
}

/**
 * A button that opens a list of actions, for a row that would otherwise hold too many buttons. Its words name the group
 * ("Export") and one arrow says it opens. Closed it is a small secondary button, so it lines up with buttons and pickers.
 */
export function Menu(props: {
  label: string;
  icon?: JSX.Element;
  items: MenuItem[];
  size?: ButtonSize;
  /** primary when opening it is the one filled action in view, such as a site header's "Get started". Not with an icon. */
  variant?: "primary" | "secondary";
  /** The edge of the opener the list lines up with: end for a menu at the end of a row, such as a header's. */
  align?: "start" | "end";
}) {
  const menu = createMenuState(() => props.items);
  return (
    <>
      <button
        {...menu.openerProps}
        ref={(el) => {
          menu.setOpener(el);
          menu.setAnchor(el);
        }}
        type="button"
        class="interspan-button interspan-menu-opener"
        data-size={props.size ?? "small"}
        data-variant={props.icon ? "plain" : props.variant ?? "secondary"}
        data-icon-only={props.icon ? "" : undefined}
        aria-label={props.icon ? props.label : undefined}
      >
        {props.icon ? <span class="interspan-button-icon" data-side="only" aria-hidden="true">{props.icon}</span> : <>
          <span class="interspan-button-label">{props.label}</span>
          <span class="interspan-picker-arrow" aria-hidden="true" />
        </>}
      </button>
      <Show when={menu.isOpen()}>
        <MenuList state={menu} items={props.items} label={props.label} alignEnd={props.align === "end"} />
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
  const menu = createMenuState(() => props.items);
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
        <MenuList state={menu} items={props.items} label="Apps" current={props.current} />
      </Show>
    </>
  );
}

/**
 * Who is signed in, as a row: their name or email, cut with an ellipsis when long, and one arrow that says it opens a menu
 * of what the account can do (Settings, Sign out). The menu opens above the row, as wide as it, as an app's sidebar keeps
 * it at its foot.
 */
export function AccountMenu(props: { name: string; items: MenuItem[] }) {
  const menu = createMenuState(() => props.items);
  return (
    <>
      <button
        {...menu.openerProps}
        ref={(el) => {
          menu.setOpener(el);
          menu.setAnchor(el);
        }}
        type="button"
        class="interspan-account"
      >
        <span class="interspan-account-name">{props.name}</span>
        <span class="interspan-picker-arrow" aria-hidden="true" />
      </button>
      <Show when={menu.isOpen()}>
        <MenuList state={menu} items={props.items} label="Account" side="top" />
      </Show>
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
export function SplitButton(props: SplitMain & { children: JSX.Element; label: string; items: MenuItem[]; size?: ButtonSize }) {
  const menu = createMenuState(() => props.items);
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
        when={props.href}
        fallback={
          <button type="button" class="interspan-button" data-size={size()} data-variant="secondary" onClick={() => (props.copy !== undefined ? copy() : props.onClick?.())}>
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
