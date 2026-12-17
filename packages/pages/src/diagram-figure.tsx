import type { DrawnDiagram } from "./code-types";

/**
 * A diagram drawn by `drawDiagram` from interspan/diagram, on the code wash. `label` says what it shows, for a screen reader.
 * It is finished SVG, so it renders on the server and in a static page as it is.
 */
export function Diagram(props: { diagram: DrawnDiagram; label: string }) {
  return (
    <figure className="interspan-diagram" role="img" aria-label={props.label}>
      <div className="interspan-diagram-drawing" dangerouslySetInnerHTML={{ __html: props.diagram.svg }} />
    </figure>
  );
}
