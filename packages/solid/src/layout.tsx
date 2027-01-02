import { children, Show, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import type { Space } from "./tokens";
import { flag } from "./flag";
import { GridViews, type GridViewsProps } from "./grid-views";
import { WideSection, type WideSectionProps } from "./wide-section";

/** Things one under another, a step of the scale apart. */
export function Stack(props: {
  /** 24 when left out. */
  gap?: Space;
  /** The element it is. It looks the same. */
  as?: "div" | "section" | "header";
  children: JSX.Element;
}) {
  return (
    <Dynamic component={props.as ?? "div"} class="interspan-stack" data-gap={props.gap ?? 24}>
      {props.children}
    </Dynamic>
  );
}

/**
 * One task alone in the middle of the page, a door: sign in, sign up, a code, early access. 416 wide at any window width,
 * as an email address needs, so fields never stretch; its parts one under another 40 apart: a Heading, then a Form.
 * In a Page with layout "door" it stands in the middle of the window.
 */
export function Narrow(props: { children: JSX.Element }) {
  return <div class="interspan-narrow">{props.children}</div>;
}

/** Things side by side, a step of the scale apart. They wrap when the line is full.
 * A Row holding a Field or a Select is one line of controls: the field takes the room, the buttons beside it take its
 * size, and the line ends where a field alone would (672), so a field and its Save button are one height. */
export function Row(props: {
  /** 8 when left out. */
  gap?: Space;
  /** center when left out. baseline for words of any size; end for controls under labels, so their boxes end on one line. */
  align?: "center" | "baseline" | "start" | "end";
  /** First thing at the start of the line, last at the end. */
  spread?: boolean;
  children: JSX.Element;
}) {
  return (
    <div class="interspan-row" data-gap={props.gap ?? 8} data-align={props.align ?? "center"} data-spread={flag(props.spread)}>
      {props.children}
    </div>
  );
}

/**
 * Controls side by side: fields, selects and buttons that act together, like a filter row or a one-line form.
 * The group sets one size for every control in it, whatever size each was given, so they share one height and one
 * text size; their boxes end on one line under their labels. Inside a Form its size wins for what it holds.
 */
export function Controls(props: {
  /** small for a filter or toolbar row, large for a form. */
  size: "small" | "large";
  children: JSX.Element;
}) {
  return (
    <div class="interspan-controls interspan-sized" data-size={props.size}>
      {props.children}
    </div>
  );
}

/**
 * The work, with a panel docked at its end about what is selected in it: an Inspector, or nothing while nothing is.
 * From 1100 the panel takes its own column and the work narrows; under that it lies over the end of the work, and on a
 * phone over the screen, until closed.
 * The dock fills the height it is given, so give its parent one (the window under the header, say).
 */
export function Dock(props: {
  /** The controls or the detail beside it. */
  panel: JSX.Element;
  children: JSX.Element;
}) {
  const panel = children(() => props.panel);
  return (
    <div class="interspan-dock">
      <div class="interspan-dock-main">{props.children}</div>
      <Show when={panel()}>
        <div class="interspan-dock-panel">{panel()}</div>
      </Show>
    </div>
  );
}

/**
 * A figure or the work, with a panel of controls beside it at a fixed width (an inspector's): a price calculator beside
 * its drawing. The panel keeps its width and the figure takes the rest, side by side down to the narrowest the figure can
 * still be read at, then the panel goes under it.
 */
export function Beside(props: {
  /** The controls or the detail beside it. */
  panel: JSX.Element;
  children: JSX.Element;
  /** The figure's width over its height. The figure then narrows so it never stands taller than the window under the
   * header, less the page's top space above and below it; the room it leaves lies between it and the panel. */
  ratio?: number;
  /** Which comes first once the panel drops under the figure. "panel" puts the controls and the answer in the first
   * screen on a short phone. */
  stacked?: "figure-first" | "panel-first";
  /** How wide the panel stands beside the figure: an inspector's width (384), or as wide as what it holds. Either way it
   * ends on the row's end, and takes the whole line once it drops under the figure. */
  panelWidth?: "inspector" | "content";
}) {
  return (
    <div
      class="interspan-beside"
      data-stacked={props.stacked ?? "figure-first"}
      data-panel={props.panelWidth ?? "inspector"}
      data-ratio={flag(props.ratio !== undefined)}
      style={props.ratio === undefined ? undefined : { "--interspan-beside-ratio": props.ratio }}
    >
      <div class="interspan-beside-main">{props.children}</div>
      <div class="interspan-beside-panel">{props.panel}</div>
    </div>
  );
}

export type GridColumn = 1 | 2 | 3 | 4;

/** The page's four columns, or three for three equal things side by side (plans, a narrow form in the middle). Put Cells in it.
 * Content that has nothing for the fourth column uses three, so nothing is left blank on the right. Under the desktop width
 * the Cells stack; give `views`, one name per Cell, and one Cell shows at a time there instead, picked by a switch over it. */
export function Grid(props: {
  /** How many to a row on a desktop. */
  columns?: 3 | 4;
  children: JSX.Element;
} & (Partial<Record<keyof GridViewsProps, never>> | GridViewsProps)) {
  return (
    <Show
      when={props.views}
      fallback={
        <div class="interspan-grid" data-columns={props.columns ?? 4}>
          {props.children}
        </div>
      }
    >
      {(views) => (
        <GridViews views={views()} view={props.view} onViewChange={props.onViewChange} columns={props.columns ?? 4}>
          {props.children}
        </GridViews>
      )}
    </Show>
  );
}

/** A place on the Grid: how many columns it spans and, if it matters, the column it starts on. Under the desktop width it takes the full row. */
export function Cell(props: {
  /** How many columns it takes. */
  span: GridColumn;
  /** The column it starts on. The next free one when left out. */
  start?: GridColumn;
  children: JSX.Element;
}) {
  return (
    <div class="interspan-cell" data-span={props.span} data-start={props.start}>
      {props.children}
    </div>
  );
}

/**
 * A part of a page. Sections sit one section gap apart, so a page never sets that gap itself.
 * With a `name`, the name heads the first column and the part fills the other three. Under the desktop width it stands over it.
 * In an app (`layout="app"` or `"screen"`) named sections are settings: the first stands a section gap under the page
 * title, each part stops at a field's width (672) so its fields, tables and buttons end on one edge, and every control
 * and line of words in it takes the small size, whatever size each was given, so one column never mixes two heights.
 * With `wide` it is a part of a data page, a table or a chart: the name stands over it, it takes the whole width, and its
 * controls keep their size.
 */
export function Section(
  props:
    | {
        id?: string;
        /** The words over it, or beside it. */
        name?: string;
        wide?: false;
        count?: never;
        badge?: never;
        action?: never;
        children: JSX.Element;
      }
    | ({
        /** A part of a data page: the name over it, and the whole width under it. */
        wide: true;
      } & WideSectionProps),
) {
  if (props.wide) return <WideSection {...props} />;
  const nameId = () => (props.id ? `${props.id}-name` : undefined);
  return (
    <Show
      when={props.name}
      fallback={
        <section class="interspan-section" id={props.id}>
          {props.children}
        </section>
      }
    >
      <section class="interspan-section" data-named="" id={props.id} aria-labelledby={nameId()}>
        <h2 class="interspan-section-name" id={nameId()}>
          {props.name}
        </h2>
        <div class="interspan-section-content">{props.children}</div>
      </section>
    </Show>
  );
}

/** A hairline. Use it only where the structure needs one. With a `label` ("or"), the word sits between two hairlines, for two ways to do one thing. */
export function Separator(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label?: string;
  /** unread: where what you have not seen starts. The word and the lines take the unread mark's color. */
  tone?: "unread";
}) {
  return (
    <Show when={props.label} fallback={<hr class="interspan-separator" data-tone={props.tone} />}>
      <div class="interspan-separator" role="separator" data-label="" data-tone={props.tone}>
        {props.label}
      </div>
    </Show>
  );
}

/** Words for a screen reader that the eye does not need. */
export function VisuallyHidden(props: { children: JSX.Element }) {
  return <span class="interspan-visually-hidden">{props.children}</span>;
}
