import { onCleanup, onMount, type JSX } from "solid-js";
import { holdRow } from "./sticky-row-place";

/**
 * A row that stays in view under an app's header and title while the page scrolls: TabLinks, a Toolbar, or both side by
 * side. Rows stack, and the lowest ends in one hairline. It lets go where the rows would take over a third of the window,
 * and a phone keeps one short row. Outside a Page with layout "app", or inside a dialog or a scroller, it is a plain row.
 */
export function StickyRow(props: { children: JSX.Element }) {
  let row!: HTMLDivElement;
  onMount(() => onCleanup(holdRow(row)));
  return (
    <div ref={row} class="interspan-sticky-row">
      {props.children}
    </div>
  );
}
