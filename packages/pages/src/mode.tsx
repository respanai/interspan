import type { ReactNode } from "react";
import type { ModeName } from "./tokens";

/**
 * Everything inside takes the mode: a dark part on a light page, or the reverse. It paints the mode's background, unless
 * `background` is "none": then only its colors change, for controls laid on a surface that is always dark (footage, a
 * dark band of the page's own).
 */
export function Mode(props: {
  /** light or dark. */
  name: ModeName;
  /** none leaves the ground as it is and only changes the colors on it. */
  background?: "mode" | "none";
  children: ReactNode;
}) {
  return (
    <div className="interspan interspan-mode" data-mode={props.name} data-background={props.background === "none" ? "none" : undefined}>
      {props.children}
    </div>
  );
}

/**
 * Shows what is inside only while the page is in one mode: a screenshot taken in light beside its dark twin. It follows the
 * page's mode, set on <html> before the first paint, so the wrong one never flashes in.
 */
export function InMode(props: {
  /** The mode it shows in. */
  name: ModeName;
  children: ReactNode;
}) {
  return (
    <div className="interspan-in-mode" data-show={props.name}>
      {props.children}
    </div>
  );
}
