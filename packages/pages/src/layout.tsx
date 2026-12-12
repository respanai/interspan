import type { ReactNode } from "react";
import type { Space } from "./tokens";
import { flag } from "./flag";

/** Things one under another, a step of the scale apart. */
export function Stack(props: { gap: Space; as?: "div" | "section" | "header"; children: ReactNode }) {
  const Tag = props.as ?? "div";
  return (
    <Tag className="interspan-stack" data-gap={props.gap}>
      {props.children}
    </Tag>
  );
}

/** Things side by side, a step of the scale apart. They wrap when the line is full. */
export function Row(props: {
  gap: Space;
  align: "center" | "baseline" | "start";
  /** First thing at the start of the line, last at the end. */
  spread?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="interspan-row" data-gap={props.gap} data-align={props.align} data-spread={flag(props.spread)}>
      {props.children}
    </div>
  );
}

export type GridColumn = 1 | 2 | 3 | 4;

/** The page's four columns. Put Cells in it. */
export function Grid(props: { children: ReactNode }) {
  return <div className="interspan-grid">{props.children}</div>;
}

/** A place on the Grid: how many columns it spans and, if it matters, the column it starts on. Under the desktop width it takes the full row. */
export function Cell(props: { span: GridColumn; start?: GridColumn; children: ReactNode }) {
  return (
    <div className="interspan-cell" data-span={props.span} data-start={props.start}>
      {props.children}
    </div>
  );
}

/** A part of a page. Sections sit one section gap apart, so a page never sets that gap itself. */
export function Section(props: { id?: string; children: ReactNode }) {
  return (
    <section className="interspan-section" id={props.id}>
      {props.children}
    </section>
  );
}

/** A hairline. Use it only where the structure needs one. */
export function Separator() {
  return <hr className="interspan-separator" />;
}

/** Words for a screen reader that the eye does not need. */
export function VisuallyHidden(props: { children: ReactNode }) {
  return <span className="interspan-visually-hidden">{props.children}</span>;
}
