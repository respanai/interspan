import type { ReactNode } from "react";

/**
 * A region that scrolls on its own, up and down (y) or sideways (x). Its content fades out at an edge with more past it,
 * the scrollbar shows only under the pointer, and reaching the end never scrolls the page behind.
 * `label` names the region for a screen reader and lets the keyboard reach it, so arrows and Page Down scroll it.
 */
export function ScrollArea(props: { axis: "x" | "y"; label: string; children: ReactNode }) {
  return (
    <div className="interspan-scroll" data-axis={props.axis} role="region" aria-label={props.label} tabIndex={0}>
      {props.children}
    </div>
  );
}
