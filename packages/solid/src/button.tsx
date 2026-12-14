import { children, Match, Show, Switch, type JSX } from "solid-js";
import type { ControlSize } from "./tokens";
import { flag, passThrough, type PassThroughProps } from "./flag";
import { Anchor } from "./link";
import { Tooltip } from "./tooltip";
import { CopyLabel, createCopy } from "./copy-button";

export type ButtonSize = ControlSize;
export type ButtonVariant = "primary" | "secondary" | "plain" | "danger" | "bracket";

type Handler<E extends Event> = JSX.EventHandler<HTMLButtonElement, E>;

type Common = {
  /** small (the default) for actions in a row, large for the one a section is built around. There is no third size. */
  size?: ButtonSize;
  /** secondary (the default): a quiet action. primary: the one filled action in view, chosen on purpose. bracket: a primary whose brand marks open around its words under a pointer, widening it; one per page, for the action the page exists for. plain: words with no fill, for a row of actions such as a header. danger: an action that deletes or cannot be undone, filled in the error color. */
  variant?: ButtonVariant;
  /** As wide as its container. */
  fullWidth?: boolean;
  disabled?: boolean;
} & PassThroughProps;

/** Words, with a mark before them if it helps tell the action apart. The mark is decoration: the words name the action. */
type Labelled = { children: JSX.Element; icon?: JSX.Element; label?: never };
/** A mark alone, as square as the button is high. `label` names the action: it is read out, and shown in a tooltip under a pointer. */
type IconOnly = { icon: JSX.Element; label: string; children?: never };

type NoButtonProps = { onClick?: never; type?: never; form?: never; name?: never; value?: never; id?: never; onPointerDown?: never; onPointerMove?: never; onPointerLeave?: never; onKeyDown?: never; onFocus?: never; onBlur?: never };
type AsLink = { href: string; ref?: HTMLAnchorElement | ((el: HTMLAnchorElement) => void); copy?: never } & NoButtonProps;
type AsButton = {
  href?: never;
  copy?: never;
  /** The element, for a menu or popover anchored to it. */
  ref?: HTMLButtonElement | ((el: HTMLButtonElement) => void);
  onClick?: Handler<MouseEvent>;
  type?: "button" | "submit";
  /** The id of the form it submits, when it sits outside that form, such as in a dialog's footer. */
  form?: string;
  name?: string;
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
type AsCopy = { copy: string; ref?: HTMLButtonElement | ((el: HTMLButtonElement) => void); href?: never } & NoButtonProps;

export type ButtonProps = Common & ((Labelled & (AsLink | AsButton | AsCopy)) | (IconOnly & (AsLink | AsButton)));

/** A button owns its size. It takes no class and no style, so a page cannot give it another one. */
export function Button(props: ButtonProps) {
  const isIconOnly = () => props.label !== undefined;
  const icon = children(() => props.icon);
  const variant = () => props.variant ?? "secondary";
  // The brand's mark (tokens: mark-open, mark-close), drawn by the stylesheet, so a brand with no mark gets a plain primary.
  const Mark = () => (
    <Show when={variant() === "bracket"}>
      <span class="interspan-button-mark" aria-hidden="true" />
    </Show>
  );
  const Icon = () => (
    <Show when={icon()}>
      <span class="interspan-button-icon" aria-hidden="true">
        {icon()}
      </span>
    </Show>
  );
  const Inner = () => (
    <Show when={!isIconOnly()} fallback={<Icon />}>
      <Mark />
      <Icon />
      <span class="interspan-button-label">{props.children}</span>
      <Mark />
    </Show>
  );
  const shared = () => ({
    ...passThrough(props),
    "aria-label": isIconOnly() ? props.label : props["aria-label"],
    class: "interspan-button",
    "data-size": props.size ?? "small",
    "data-variant": variant(),
    "data-full-width": flag(props.fullWidth),
    "data-icon-only": flag(isIconOnly()),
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
          onClick={props.onClick}
          id={props.id}
          onPointerDown={props.onPointerDown}
          onPointerMove={props.onPointerMove}
          onPointerLeave={props.onPointerLeave}
          onKeyDown={props.onKeyDown}
          onFocus={props.onFocus}
          onBlur={props.onBlur}
        >
          <Inner />
        </button>
      }
    >
      <Match when={props.copy !== undefined}>
        <CopyingButton text={props.copy ?? ""} shared={shared()} ref={props.ref as HTMLButtonElement} disabled={props.disabled} mark={Mark} icon={<Icon />}>
          {props.children}
        </CopyingButton>
      </Match>
      <Match when={props.href !== undefined && props.disabled}>
        <a {...shared()} ref={props.ref as HTMLAnchorElement} role="link" aria-disabled="true">
          <Inner />
        </a>
      </Match>
      <Match when={props.href !== undefined}>
        <Anchor {...shared()} ref={props.ref as HTMLAnchorElement} href={props.href ?? ""}>
          <Inner />
        </Anchor>
      </Match>
    </Switch>
  );
  // A button that opens a menu, popover or hover card shows that instead, so it never stacks a tooltip on it.
  const opensSurface = () => props["aria-expanded"] !== undefined || props["aria-haspopup"] !== undefined;
  return (
    <Show when={isIconOnly() && props.label && !opensSurface()} fallback={element()}>
      <Tooltip content={props.label ?? ""}>{element()}</Tooltip>
    </Show>
  );
}

/** A Button with `copy`: a plain button that copies the text and says so in its own width. */
function CopyingButton(props: {
  text: string;
  children: JSX.Element;
  mark: () => JSX.Element;
  icon: JSX.Element;
  shared: Record<string, unknown>;
  ref?: HTMLButtonElement;
  disabled?: boolean;
}) {
  const [copied, copy] = createCopy(() => props.text);
  return (
    <button {...props.shared} ref={props.ref} type="button" disabled={props.disabled} onClick={copy}>
      {props.mark()}
      {props.icon}
      <CopyLabel isCopied={copied()}>{props.children}</CopyLabel>
      {props.mark()}
    </button>
  );
}
