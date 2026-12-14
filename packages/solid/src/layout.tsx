import { Show, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import type { Space } from "./tokens";
import { flag } from "./flag";

/** Things one under another, a step of the scale apart. */
export function Stack(props: { /** 24 when left out. */ gap?: Space; as?: "div" | "section" | "header"; children: JSX.Element }) {
  return (
    <Dynamic component={props.as ?? "div"} class="interspan-stack" data-gap={props.gap ?? 24}>
      {props.children}
    </Dynamic>
  );
}

/** Things side by side, a step of the scale apart. They wrap when the line is full. */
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
 * text size; their boxes end on one line under their labels.
 */
export function Controls(props: {
  /** small for a filter or toolbar row, large for a form. */
  size: "small" | "large";
  children: JSX.Element;
}) {
  return (
    <div class="interspan-controls" data-size={props.size}>
      {props.children}
    </div>
  );
}

export type GridColumn = 1 | 2 | 3 | 4;

/** The page's four columns, or three for three equal things side by side (plans, a narrow form in the middle). Put Cells in it.
 * Content that has nothing for the fourth column uses three, so nothing is left blank on the right. */
export function Grid(props: { columns?: 3 | 4; children: JSX.Element }) {
  return (
    <div class="interspan-grid" data-columns={props.columns ?? 4}>
      {props.children}
    </div>
  );
}

/** A place on the Grid: how many columns it spans and, if it matters, the column it starts on. Under the desktop width it takes the full row. */
export function Cell(props: { span: GridColumn; start?: GridColumn; children: JSX.Element }) {
  return (
    <div class="interspan-cell" data-span={props.span} data-start={props.start}>
      {props.children}
    </div>
  );
}

/**
 * A part of a page. Sections sit one section gap apart, so a page never sets that gap itself.
 * With a `name`, the name heads the first column and the part fills the other three. Under the desktop width it stands over it.
 */
export function Section(props: { id?: string; name?: string; children: JSX.Element }) {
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

/** A hairline. Use it only where the structure needs one. */
export function Separator() {
  return <hr class="interspan-separator" />;
}

/** Words for a screen reader that the eye does not need. */
export function VisuallyHidden(props: { children: JSX.Element }) {
  return <span class="interspan-visually-hidden">{props.children}</span>;
}
