import type { FocusEvent, KeyboardEvent, MouseEvent, PointerEvent, ReactNode, Ref } from "react";
import type { ControlSize } from "./tokens";
import { flag, passThrough, type PassThroughProps } from "./flag";
import { Anchor } from "./link";
import { opening, type LinkOpening } from "./link-opening";
import { Tooltip } from "./tooltip";
import { CopyingButton, CopyLabel } from "./copy-button";
import { say } from "./words";

export type ButtonSize = ControlSize;
export type ButtonVariant = "primary" | "secondary" | "plain" | "danger" | "bracket";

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
  children: ReactNode;
  /** A mark before the words. */
  leftIcon?: ReactNode;
  /** A mark after the words. */
  rightIcon?: ReactNode;
  icon?: never;
  label?: never;
  detail?: never;
};
/** A mark alone, as square as the button is high. `label` names the action: it is read out, and shown in a tooltip under a pointer. */
type IconOnly = {
  /** A mark before the words. */
  icon: ReactNode;
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** A second line in its tooltip, for what the name leaves open. */
  detail?: string;
  children?: never;
  leftIcon?: never;
  rightIcon?: never;
};

type AsLink = LinkOpening & { href: string; ref?: Ref<HTMLAnchorElement>; copy?: never; pending?: never; saved?: never; onClick?: never; type?: never; form?: never; name?: never; value?: never; id?: never; onPointerDown?: never; onPointerMove?: never; onPointerLeave?: never; onKeyDown?: never; onFocus?: never; onBlur?: never };
type NotALink = { download?: never; prefetch?: never; newTab?: never };
type AsButton = NotALink & {
  href?: never;
  copy?: never;
  /** The element, for a menu or popover anchored to it (React 19 ref). */
  ref?: Ref<HTMLButtonElement>;
  /** Its action is running: a ring turns where the words were and presses do nothing. The button keeps its size, place
   * and fill, so nothing beside it moves. Announce the outcome on the page; never swap the words for "Saving…". */
  pending?: boolean;
  /** For a Save: true for a moment after it worked. The button says "Saved" in its own width, so nothing beside it moves.
   * Give it from the start (false), so the width already holds both words. */
  saved?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** submit sends the form it is in. button when left out. */
  type?: "button" | "submit";
  /** The id of the form it submits, when it sits outside that form, such as in a dialog's footer. */
  form?: string;
  /** What a form sends it as. */
  name?: string;
  /** What a form sends when this button sends it. */
  value?: string;
  /** What a menu, popover or tooltip trigger hands its button (Radix `asChild`): a menu opens on pointer down and on Enter, Space or an arrow key. */
  id?: string;
  onPointerDown?: (event: PointerEvent<HTMLButtonElement>) => void;
  onPointerMove?: (event: PointerEvent<HTMLButtonElement>) => void;
  onPointerLeave?: (event: PointerEvent<HTMLButtonElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onFocus?: (event: FocusEvent<HTMLButtonElement>) => void;
  onBlur?: (event: FocusEvent<HTMLButtonElement>) => void;
};

/** A button that copies `copy` and says "Copied" for a moment, in its own width, so nothing beside it moves. */
type AsCopy = NotALink & {
  /** What a press copies. */
  copy: string;
  /** Runs once the text is on the clipboard, for what waits on the copy. */
  onCopied?: () => void;
  ref?: Ref<HTMLButtonElement>;
  href?: never;
  pending?: never;
  saved?: never;
  onClick?: never;
  type?: never;
  form?: never;
  name?: never;
  value?: never;
  id?: never;
  onPointerDown?: never;
  onPointerMove?: never;
  onPointerLeave?: never;
  onKeyDown?: never;
  onFocus?: never;
  onBlur?: never;
};

/** The place someone is already in, standing where the button that leads there stands on other pages: the same size, words in ink with no fill,
 * read out as the current page, and nothing to press. */
type AsCurrent = Omit<Common, "variant" | "disabled"> & {
  /** The page or view this button leads to is the open one. */
  current: true;
  children: ReactNode;
};

type ActionProps = Common & { current?: never } & ((Labelled & (AsLink | AsButton | AsCopy)) | (IconOnly & (AsLink | AsButton)));

export type ButtonProps = ActionProps | AsCurrent;

/** A press while its action runs: nothing happens, and the form it belongs to is not sent again. */
const refuse = (e: { preventDefault: () => void; stopPropagation: () => void }) => {
  e.preventDefault();
  e.stopPropagation();
};

/** A button owns its size. It takes no class name and no style, so a page cannot give it another one. */
export function Button(props: ButtonProps) {
  if (!props.current) return <ActionButton {...props} />;
  return (
    <span {...passThrough(props)} className="interspan-button" data-size={props.size ?? "small"} data-size-default={flag(props.size === undefined)} data-variant="current" data-full-width={flag(props.fullWidth)} aria-current="page">
      <span className="interspan-button-label">{props.children}</span>
    </span>
  );
}

function ActionButton({ ref, ...props }: ActionProps) {
  const isIconOnly = props.label !== undefined;
  // Words that leave the site end in the arrow Link draws, so a reader knows before the press. The page never types it.
  // One that opens in place (newTab false) stays with the reader's own product, so it has none.
  const isOut = props.href !== undefined && props.newTab !== false && /^https?:\/\//.test(props.href);
  const variant = props.variant ?? "secondary";
  // The brand's mark (tokens: mark-open, mark-close), drawn by the stylesheet, so a brand with no mark gets a plain primary.
  const mark = variant === "bracket" ? <span className="interspan-button-mark" aria-hidden="true" /> : null;
  const iconOf = (node: ReactNode, side: "left" | "right" | "only") =>
    node ? (
      <span className="interspan-button-icon" data-side={side} aria-hidden="true">
        {node}
      </span>
    ) : null;
  const left = iconOf(props.leftIcon, "left");
  const right = iconOf(props.rightIcon, "right");
  const inner = isIconOnly ? (
    iconOf(props.icon, "only")
  ) : (
    <>
      {mark}
      {left}
      {props.saved === undefined ? (
        <span className="interspan-button-label">
          {props.children}
          {isOut && !props.rightIcon ? <span aria-hidden="true"> ↗</span> : null}
        </span>
      ) : (
        <CopyLabel isCopied={props.saved} done={say("Saved")}>
          {props.children}
        </CopyLabel>
      )}
      {right}
      {mark}
    </>
  );
  const shared = {
    ...passThrough(props),
    "aria-label": isIconOnly ? props.label : passThrough(props)["aria-label"],
    className: "interspan-button",
    "data-size": props.size ?? "small",
    "data-size-default": flag(props.size === undefined),
    "data-variant": variant,
    "data-full-width": flag(props.fullWidth),
    "data-icon-only": flag(isIconOnly),
    "data-pending": flag(props.pending),
    "aria-busy": props.pending || passThrough(props)["aria-busy"],
  };
  let element: ReactNode;
  if (props.copy !== undefined) {
    element = (
      <CopyingButton text={props.copy} onCopied={props.onCopied} shared={shared} ref={ref as Ref<HTMLButtonElement>} disabled={props.disabled} before={<>{mark}{left}</>} after={<>{right}{mark}</>}>
        {props.children}
      </CopyingButton>
    );
  } else if (props.href !== undefined) {
    element = props.disabled ? (
      <a {...shared} ref={ref as Ref<HTMLAnchorElement>} role="link" aria-disabled="true">
        {inner}
      </a>
    ) : (
      <Anchor {...shared} {...opening(props)} ref={ref as Ref<HTMLAnchorElement>} href={props.href}>
        {inner}
      </Anchor>
    );
  } else {
    element = (
      <button
        {...shared}
        ref={ref as Ref<HTMLButtonElement>}
        type={props.type ?? "button"}
        form={props.form}
        name={props.name}
        value={props.value}
        disabled={props.disabled}
        // Busy, not gone: it keeps focus and its name, and a press does nothing.
        aria-disabled={props.pending || undefined}
        onClick={props.pending ? refuse : props.onClick}
        id={props.id}
        onPointerDown={props.pending ? undefined : props.onPointerDown}
        onPointerMove={props.onPointerMove}
        onPointerLeave={props.onPointerLeave}
        onKeyDown={props.pending ? undefined : props.onKeyDown}
        onFocus={props.onFocus}
        onBlur={props.onBlur}
      >
        {inner}
        {props.pending ? <span className="interspan-button-spinner" aria-hidden="true" /> : null}
      </button>
    );
  }
  // A button that opens a menu, popover or hover card shows that instead, so it never stacks a tooltip on it.
  const opensSurface = props["aria-expanded"] !== undefined || props["aria-haspopup"] !== undefined;
  return isIconOnly && props.label && !opensSurface ? <Tooltip content={props.label} detail={props.detail}>{element}</Tooltip> : element;
}
