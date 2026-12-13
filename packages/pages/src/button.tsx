import type { ReactNode } from "react";
import type { ControlSize } from "./tokens";
import { flag, passThrough, type PassThroughProps } from "./flag";
import { Anchor } from "./link";

export type ButtonSize = ControlSize;
export type ButtonVariant = "primary" | "bracket" | "secondary" | "plain";

type Common = {
  /** small (the default) for actions in a row, large for the one a section is built around. There is no third size. */
  size?: ButtonSize;
  /** secondary (the default): a quiet action. primary: the one filled action in view, chosen on purpose. bracket: a primary whose brand marks open around its words under a pointer, widening it; one per page, for the action the page exists for. plain: words with no fill, for a row of actions such as a header. */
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
  const variant = props.variant ?? "secondary";
  // The brand's mark (tokens: mark-open, mark-close), drawn by the stylesheet, so a brand with no mark gets a plain primary.
  const mark = variant === "bracket" ? <span className="interspan-button-mark" aria-hidden="true" /> : null;
  const inner = (
    <>
      {mark}
      <span className="interspan-button-label">{props.children}</span>
      {mark}
    </>
  );
  const shared = {
    ...passThrough(props),
    className: "interspan-button",
    "data-size": props.size ?? "small",
    "data-variant": variant,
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
