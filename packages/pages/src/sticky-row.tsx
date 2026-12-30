"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { holdRow } from "./sticky-row-place";

/**
 * A row that stays in view under an app's header and title while the page scrolls: TabLinks, a Toolbar, or both side by
 * side. Rows stack, and the lowest ends in one hairline. It lets go where the rows would take over a third of the window,
 * and a phone keeps one short row. Outside a Page with layout "app", or inside a dialog or a scroller, it is a plain row.
 */
export function StickyRow(props: { children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => (row.current ? holdRow(row.current) : undefined), []);
  return (
    <div ref={row} className="interspan-sticky-row">
      {props.children}
    </div>
  );
}
