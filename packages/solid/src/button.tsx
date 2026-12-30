import { children, Match, Show, Switch, type JSX } from "solid-js";
import type { ControlSize } from "./tokens";
import { flag, passThrough, type PassThroughProps } from "./flag";
import { Anchor } from "./link";
import { opening, type LinkOpening } from "./link-opening";
import { Tooltip } from "./tooltip";
import { CopyLabel, createCopy } from "./copy-button";
import { say } from "./words";

export type ButtonSize = ControlSize;
export type ButtonVariant = "primary" | "secondary" | "plain" | "danger" | "bracket";

type Handler<E extends Event> = JSX.EventHandler<HTMLButtonElement, E>;

type Common = {
  /** small (the default) for actions in a row, large for the one a section is built around. There is no third size. */
  size?: ButtonSize;
  /** secondary (the default): a quiet action. primary: the one filled action in view, chosen on purpose. bracket: a primary whose brand marks open around its words under a pointer, within its own padding; one per page, for the action the page exists for. plain: words with no fill, for a row of actions such as a header. danger: an action that deletes or cannot be undone, filled in the error color. */
  variant?: ButtonVariant;
  /** As wide as its container. */
  fullWidth?: boolean;
  disabled?: boolean;
} & PassThroughProps;

/** Words, with a mark before them (`leftIcon`, to tell the action apart) or after them (`rightIcon`, where it leads: an
 * arrow, a chevron). A mark is decoration: the words name the action. */
type Labelled = {
  children: JSX.Element;
  /** A mark before the words. */
  leftIcon?: JSX.Element;
  /** A mark after the words. */
  rightIcon?: JSX.Element;
  icon?: never;
  label?: never;
  detail?: never;
};
/** A mark alone, as square as the button is high. `label` names the action: it is read out, and shown in a tooltip under a pointer. */
type IconOnly = {
  /** A mark before the words. */
  icon: JSX.Element;
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** A second line in its tooltip, for what the name leaves open. */
  detail?: string;
  children?: never;
  leftIcon?: never;
  rightIcon?: never;
};

type NoButtonProps = { onClick?: never; type?: never; form?: never; name?: never; value?: never; id?: never; onPointerDown?: never; onPointerMove?: never; onPointerLeave?: never; onKeyDown?: never; onFocus?: never; onBlur?: never };
type AsLink = LinkOpening & { href: string; ref?: HTMLAnchorElement | ((el: HTMLAnchorElement) => void); copy?: never; pending?: never; saved?: never } & NoButtonProps;
type NotALink = { download?: never; prefetch?: never; newTab?: never };
type AsButton = NotALink & {
  href?: never;
  copy?: never;
  /** The element, for a menu or popover anchored to it. */
  ref?: HTMLButtonElement | ((el: HTMLButtonElement) => void);
  /** Its action is running: a ring turns where the words were and presses do nothing. The button keeps its size, place
   * and fill, so nothing beside it moves. Announce the outcome on the page; never swap the words for "Saving…". */
  pending?: boolean;
  /** For a Save: true for a moment after it worked. The button says "Saved" in its own width, so nothing beside it moves.
   * Give it from the start (false), so the width already holds both words. */
  saved?: boolean;
  onClick?: Handler<MouseEvent>;
  /** submit sends the form it is in. button when left out. */
  type?: "button" | "submit";
  /** The id of the form it submits, when it sits outside that form, such as in a dialog's footer. */
  form?: string;
  /** What a form sends it as. */
  name?: string;
  /** What a form sends when this button sends it. */
  value?: string;
  /** What a menu, popover or tooltip trigger hands its button: a menu opens on pointer down and on Enter, Space or an arrow key. */
  id?: string;
  onPointerDown?: Handler<PointerEvent>;
  onPointerMove?: Handler<PointerEvent>;
  onPointerLeave?: Handler<PointerEvent>;
  onKeyDown?: Handler<KeyboardEvent>;
  onFocus?: Handler<FocusEvent>;
  onBlur?: Handler<FocusEvent>;
};

/** A button that copies `copy` and says "Copied" for a moment, in its own width, so nothing beside it moves. */
type AsCopy = NotALink & {
  /** What a press copies. */
  copy: string;
  /** Runs once the text is on the clipboard, for what waits on the copy. */
  onCopied?: () => void;
  ref?: HTMLButtonElement | ((el: HTMLButtonElement) => void);
  href?: never;
  pending?: never;
  saved?: never;
} & NoButtonProps;

/** The place someone is already in, standing where the button that leads there stands on other pages: the same size, words in ink with no fill,
 * read out as the current page, and nothing to press. */
type AsCurrent = Omit<Common, "variant" | "disabled"> & {
  /** The page or view this button leads to is the open one. */
  current: true;
  children: JSX.Element;
};

type ActionProps = Common & { current?: never } & ((Labelled & (AsLink | AsButton | AsCopy)) | (IconOnly & (AsLink | AsButton)));

export type ButtonProps = ActionProps | AsCurrent;

/** A press while its action runs: nothing happens, and the form it belongs to is not sent again. */
const refuse = (e: { preventDefault: () => void; stopPropagation: () => void }) => {
  e.preventDefault();
  e.stopPropagation();
};

/** A button owns its size. It takes no class and no style, so a page cannot give it another one. */
export function Button(props: ButtonProps) {
  return (
    <Show when={props.current} fallback={<ActionButton {...(props as ActionProps)} />}>
      <span {...passThrough(props)} class="interspan-button" data-size={props.size ?? "small"} data-size-default={flag(props.size === undefined)} data-variant="current" data-full-width={flag(props.fullWidth)} aria-current="page">
        <span class="interspan-button-label">{props.children}</span>
      </span>
    </Show>
  );
}

function ActionButton(props: ActionProps) {
  const isIconOnly = () => props.label !== undefined;
  // Words that leave the site end in the arrow Link draws, so a reader knows before the press. The page never types it.
  const isOut = () => props.href !== undefined && props.newTab !== false && /^https?:\/\//.test(props.href);
  const icon = children(() => props.icon);
  const leftIcon = children(() => props.leftIcon);
  const rightIcon = children(() => props.rightIcon);
  const variant = () => props.variant ?? "secondary";
  // The brand's mark (tokens: mark-open, mark-close), drawn by the stylesheet, so a brand with no mark gets a plain primary.
  const Mark = () => (
    <Show when={variant() === "bracket"}>
      <span class="interspan-button-mark" aria-hidden="true" />
    </Show>
  );
  const IconOf = (p: { node: JSX.Element; side: "left" | "right" | "only" }) => (
    <Show when={p.node}>
      <span class="interspan-button-icon" data-side={p.side} aria-hidden="true">
        {p.node}
      </span>
    </Show>
  );
  const Left = () => <IconOf node={leftIcon()} side="left" />;
  const Right = () => <IconOf node={rightIcon()} side="right" />;
  const Inner = () => (
    <Show when={!isIconOnly()} fallback={<IconOf node={icon()} side="only" />}>
      <Mark />
      <Left />
      <Show
        when={props.saved === undefined}
        fallback={
          <CopyLabel isCopied={props.saved === true} done={say("Saved")}>
            {props.children}
          </CopyLabel>
        }
      >
        <span class="interspan-button-label">
          {props.children}
          {isOut() && !rightIcon() ? <span aria-hidden="true"> ↗</span> : null}
        </span>
      </Show>
      <Right />
      <Mark />
    </Show>
  );
  const shared = () => ({
    ...passThrough(props),
    "aria-label": isIconOnly() ? props.label : props["aria-label"],
    class: "interspan-button",
    "data-size": props.size ?? "small",
    "data-size-default": flag(props.size === undefined),
    "data-variant": variant(),
    "data-full-width": flag(props.fullWidth),
    "data-icon-only": flag(isIconOnly()),
    "data-pending": flag(props.pending),
    "aria-busy": props.pending || props["aria-busy"],
  });
  const element = () => (
    <Switch
      fallback={
        <button
          {...shared()}
          ref={props.ref as HTMLButtonElement}
          type={props.type ?? "button"}
          form={props.form}
          name={props.name}
          value={props.value}
          disabled={props.disabled}
          // Busy, not gone: it keeps focus and its name, and a press does nothing.
          aria-disabled={props.pending || undefined}
          onClick={(e) => (props.pending ? refuse(e) : props.onClick?.(e))}
          id={props.id}
          onPointerDown={(e) => props.pending || props.onPointerDown?.(e)}
          onPointerMove={props.onPointerMove}
          onPointerLeave={props.onPointerLeave}
          onKeyDown={(e) => props.pending || props.onKeyDown?.(e)}
          onFocus={props.onFocus}
          onBlur={props.onBlur}
        >
          <Inner />
          <Show when={props.pending}>
            <span class="interspan-button-spinner" aria-hidden="true" />
          </Show>
        </button>
      }
    >
      <Match when={props.copy !== undefined}>
        <CopyingButton text={props.copy ?? ""} onCopied={(props as AsCopy).onCopied} shared={shared()} ref={props.ref as HTMLButtonElement} disabled={props.disabled} before={() => <><Mark /><Left /></>} after={() => <><Right /><Mark /></>}>
          {props.children}
        </CopyingButton>
      </Match>
      <Match when={props.href !== undefined && props.disabled}>
        <a {...shared()} ref={props.ref as HTMLAnchorElement} role="link" aria-disabled="true">
          <Inner />
        </a>
      </Match>
      <Match when={props.href !== undefined}>
        <Anchor {...shared()} {...opening({ href: props.href ?? "", download: props.download, prefetch: props.prefetch, newTab: props.newTab })} ref={props.ref as HTMLAnchorElement} href={props.href ?? ""}>
          <Inner />
        </Anchor>
      </Match>
    </Switch>
  );
  // A button that opens a menu, popover or hover card shows that instead, so it never stacks a tooltip on it.
  const opensSurface = () => props["aria-expanded"] !== undefined || props["aria-haspopup"] !== undefined;
  return (
    <Show when={isIconOnly() && props.label && !opensSurface()} fallback={element()}>
      <Tooltip content={props.label ?? ""} detail={props.detail}>{element()}</Tooltip>
    </Show>
  );
}

/** A Button with `copy`: a plain button that copies the text and says so in its own width. */
function CopyingButton(props: {
  text: string;
  children: JSX.Element;
  before: () => JSX.Element;
  after: () => JSX.Element;
  shared: Record<string, unknown>;
  ref?: HTMLButtonElement;
  disabled?: boolean;
  onCopied?: () => void;
}) {
  const [copied, copy] = createCopy(() => props.text, () => props.onCopied?.());
  return (
    <button {...props.shared} ref={props.ref} type="button" disabled={props.disabled} onClick={copy}>
      {props.before()}
      <CopyLabel isCopied={copied()}>{props.children}</CopyLabel>
      {props.after()}
    </button>
  );
}
