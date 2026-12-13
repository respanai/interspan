import type { MouseEvent, ReactNode, Ref } from "react";
import type { ControlSize } from "./tokens";
import { flag, passThrough, type PassThroughProps } from "./flag";
import { Anchor } from "./link";
import { Tooltip } from "./tooltip";

export type ButtonSize = ControlSize;
export type ButtonVariant = "primary" | "secondary" | "plain" | "danger" | "bracket";

type Common = {
  /** small (the default) for actions in a row, large for the one a section is built around. There is no third size. */
  size?: ButtonSize;
  /** secondary (the default): a quiet action. primary: the one filled action in view, chosen on purpose. plain: words with no fill, for a row of actions such as a header. danger: an action that deletes or cannot be undone, filled in the error color. bracket: the one action a page is built around, its brackets open under a pointer. */
  variant?: ButtonVariant;
  /** As wide as its container. */
  fullWidth?: boolean;
  disabled?: boolean;
} & PassThroughProps;

/** Words, with a mark before them if it helps tell the action apart. The mark is decoration: the words name the action. */
type Labelled = { children: ReactNode; icon?: ReactNode; label?: never };
/** A mark alone, as square as the button is high. `label` names the action: it is read out, and shown in a tooltip under a pointer. */
type IconOnly = { icon: ReactNode; label: string; children?: never };

type AsLink = { href: string; ref?: Ref<HTMLAnchorElement>; onClick?: never; type?: never; form?: never; name?: never; value?: never };
type AsButton = {
  href?: never;
  /** The element, for a menu or popover anchored to it (React 19 ref). */
  ref?: Ref<HTMLButtonElement>;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit";
  /** The id of the form it submits, when it sits outside that form, such as in a dialog's footer. */
  form?: string;
  name?: string;
  value?: string;
};

export type ButtonProps = Common & (Labelled | IconOnly) & (AsLink | AsButton);

/** A button owns its size. It takes no class name and no style, so a page cannot give it another one. */
export function Button({ ref, ...props }: ButtonProps) {
  const isIconOnly = props.label !== undefined;
  const bracket = (mark: string) =>
    props.variant === "bracket" ? (
      <span className="interspan-button-bracket" aria-hidden="true">
        {mark}
      </span>
    ) : null;
  const icon = props.icon ? (
    <span className="interspan-button-icon" aria-hidden="true">
      {props.icon}
    </span>
  ) : null;
  const inner = isIconOnly ? (
    icon
  ) : (
    <>
      {bracket("[")}
      {icon}
      <span className="interspan-button-label">{props.children}</span>
      {bracket("]")}
    </>
  );
  const shared = {
    ...passThrough(props),
    "aria-label": isIconOnly ? props.label : passThrough(props)["aria-label"],
    className: "interspan-button",
    "data-size": props.size ?? "small",
    "data-variant": props.variant ?? "secondary",
    "data-full-width": flag(props.fullWidth),
    "data-icon-only": flag(isIconOnly),
  };
  let element: ReactNode;
  if (props.href !== undefined) {
    element = props.disabled ? (
      <a {...shared} ref={ref as Ref<HTMLAnchorElement>} role="link" aria-disabled="true">
        {inner}
      </a>
    ) : (
      <Anchor {...shared} ref={ref as Ref<HTMLAnchorElement>} href={props.href}>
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
        onClick={props.onClick}
      >
        {inner}
      </button>
    );
  }
  return isIconOnly && props.label ? <Tooltip content={props.label}>{element}</Tooltip> : element;
}
