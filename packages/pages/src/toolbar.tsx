import type { ReactNode } from "react";

/**
 * A row of controls over what they shape: a search, Filters, a sort. Every control takes one of the page's four columns, its
 * words at the start and its arrow at the end, and a second row stands on the lines of the first, so the row lines up with
 * the figures and tables around it. A Segmented is as wide as its words, from its column's start. Two columns where it is narrow, one in an Inspector or a Popover. It sets one size, small.
 */
export function Toolbar(props: {
  children: ReactNode;
  /** What acts on the whole, in the last column of the first row: one wide control and an icon Button, such as View and Export. */
  end?: ReactNode;
}) {
  return (
    <div className="interspan-toolbar">
      <div className="interspan-toolbar-row interspan-sized" data-size="small">
        {props.children}
        {props.end ? <ControlColumn>{props.end}</ControlColumn> : null}
      </div>
    </div>
  );
}

/**
 * A control one of the page's four columns wide, alone or with an icon Button that shares the column: a time range, then
 * Refresh. Put it last in a Heading's actions and it stands over a Toolbar's `end`. Elsewhere, such as an app's own top bar,
 * it takes a quarter of the nearest container.
 */
export function ControlColumn(props: { children: ReactNode }) {
  return <div className="interspan-control-column">{props.children}</div>;
}
