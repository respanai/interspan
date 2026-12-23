import type { CSSProperties } from "react";
import type { DrawnDiagram } from "./code-types";
import { ScrollThumb } from "./scroll-thumb";

/**
 * A diagram drawn by `drawDiagram` from interspan/diagram, on the code wash. `label` says what it shows, for a screen reader.
 * It is finished SVG, so it renders on the server and in a static page as it is. Too wide for its room, it scrolls sideways.
 */
export function Diagram(props: {
  /** What `drawDiagram` returned. */
  diagram: DrawnDiagram;
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
}) {
  return (
    <figure className="interspan-diagram" style={{ "--interspan-diagram-width": `${props.diagram.width}px` } as CSSProperties}>
      <div className="interspan-diagram-drawing interspan-scroll" data-axis="x" role="img" aria-label={props.label} dangerouslySetInnerHTML={{ __html: props.diagram.svg }} />
      <ScrollThumb axis="x" />
    </figure>
  );
}
