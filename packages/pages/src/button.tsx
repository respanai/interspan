import type { ReactNode } from "react";
import type { ControlSize } from "./tokens";
import { flag, passThrough, type PassThroughProps } from "./flag";
import { Anchor } from "./link";

export type ButtonSize = ControlSize;
export type ButtonVariant = "primary" | "secondary" | "plain" | "bracket";

type Common = {
  /** small (the default) for actions in a row, large for the one a section is built around. There is no third size. */
  size?: ButtonSize;
  /** secondary (the default): a quiet action. primary: the one filled action in view, chosen on purpose. plain: words with no fill, for a row of actions such as a header. bracket: the one action a page is built around, its brackets open under a pointer. */
  variant?: ButtonVariant;
  /** As wide as its container. */
  fullWidth?: boolean;
  disabled?: boolean;
  children: ReactNode;
} & PassThroughProps;
type AsLink = Common & { href: string; onClick?: never; type?: never };
type AsButton = Common & { href?: never; onClick?: () => void; type?: "button" | "submit" };

/** A button owns its size. It takes no class name and no style, so a page cannot give it another one. */
export function Button(props: AsLink | AsButton) {
  const bracket = (mark: string) =>
    props.variant === "bracket" ? (
      <span className="interspan-button-bracket" aria-hidden="true">
        {mark}
      </span>
    ) : null;
  const inner = (
    <>
      {bracket("[")}
      <span className="interspan-button-label">{props.children}</span>
      {bracket("]")}
    </>
  );
  const shared = {
    ...passThrough(props),
    className: "interspan-button",
    "data-size": props.size ?? "small",
    "data-variant": props.variant ?? "secondary",
    "data-full-width": flag(props.fullWidth),
  };
  if (props.href !== undefined) {
    return props.disabled ? (
      <a {...shared} role="link" aria-disabled="true">
        {inner}
      </a>
    ) : (
      <Anchor {...shared} href={props.href}>
        {inner}
      </Anchor>
    );
  }
  return (
    <button {...shared} type={props.type ?? "button"} disabled={props.disabled} onClick={props.onClick}>
      {inner}
    </button>
  );
}
