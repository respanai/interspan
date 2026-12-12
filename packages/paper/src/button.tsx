import type { ReactNode } from "react";
import type { ControlSize } from "./tokens";

export type ButtonSize = ControlSize;
export type ButtonKind = "primary" | "soft" | "key";

type Common = {
  /** small is 32px high, large is 44px. There is no third size. */
  size: ButtonSize;
  /** primary: the one filled action in view. soft: the quiet one beside it. key: Get API key only. */
  kind: ButtonKind;
  /** As wide as its container. */
  fill?: boolean;
  disabled?: boolean;
  children: ReactNode;
};
type AsLink = Common & { href: string; onClick?: never; type?: never };
type AsButton = Common & { href?: never; onClick?: () => void; type?: "button" | "submit" };

/** A button owns its size. It takes no class name and no style, so a page cannot give it another one. */
export function Button(props: AsLink | AsButton) {
  const inner = (
    <>
      {props.kind === "key" && (
        <span className="paper-button-mark" aria-hidden="true">
          [
        </span>
      )}
      <span className="paper-button-label">{props.children}</span>
      {props.kind === "key" && (
        <span className="paper-button-mark" aria-hidden="true">
          ]
        </span>
      )}
    </>
  );
  const shared = {
    className: "paper-button",
    "data-size": props.size,
    "data-kind": props.kind,
    "data-fill": props.fill ? "" : undefined,
  };
  if (props.href !== undefined) {
    return props.disabled ? (
      <a {...shared} role="link" aria-disabled="true">
        {inner}
      </a>
    ) : (
      <a {...shared} href={props.href}>
        {inner}
      </a>
    );
  }
  return (
    <button {...shared} type={props.type ?? "button"} disabled={props.disabled} onClick={props.onClick}>
      {inner}
    </button>
  );
}
