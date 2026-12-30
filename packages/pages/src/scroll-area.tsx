"use client";
import { useRef, type ReactNode } from "react";
import { useFocusStop } from "./focus-stop";
import { useScrollState } from "./scroll-state";
import { ScrollThumb } from "./scroll-thumb";

/**
 * A region that scrolls on its own, up and down (y), sideways (x), or both ways (both: a canvas, a timeline, a board). Its content fades out at an edge with more past it,
 * the scrollbar shows only under the pointer, and while it has more to scroll, reaching the end never scrolls the page behind.
 * `label` names the region for a screen reader. While it scrolls and holds nothing focusable, Tab reaches it, so arrows
 * and Page Down scroll it.
 */
export function ScrollArea(props: {
  /** Which way it scrolls. */
  axis: "x" | "y" | "both";
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  children: ReactNode;
}) {
  const region = useRef<HTMLDivElement>(null);
  useFocusStop(region, "scroll");
  useScrollState(region);
  return (
    <div className="interspan-scroll-frame">
      <div ref={region} className="interspan-scroll" data-axis={props.axis} role="region" aria-label={props.label}>
        {props.children}
      </div>
      {props.axis === "both" ? (
        <>
          <ScrollThumb axis="y" />
          <ScrollThumb axis="x" />
        </>
      ) : (
        <ScrollThumb axis={props.axis} />
      )}
    </div>
  );
}
