import type { ReactNode } from "react";
import type { ModeName } from "./tokens";

/** Everything inside takes the mode: a dark part on a light page, or the reverse. */
export function Mode(props: { name: ModeName; children: ReactNode }) {
  return (
    <div className="interspan interspan-mode" data-mode={props.name}>
      {props.children}
    </div>
  );
}

/**
 * Shows what is inside only while the page is in one mode: a screenshot taken in light beside its dark twin. It follows the
 * page's mode, set on <html> before the first paint, so the wrong one never flashes in.
 */
export function InMode(props: { name: ModeName; children: ReactNode }) {
  return (
    <div className="interspan-in-mode" data-show={props.name}>
      {props.children}
    </div>
  );
}
