import type { DrawnDiagram } from "./code-types";

/**
 * A diagram drawn by `drawDiagram` from @interspan/solid/diagram, on the code wash. `label` says what it shows, for a screen
 * reader. It is finished SVG, so it renders on the server and in a static page as it is.
 */
export function Diagram(props: { diagram: DrawnDiagram; label: string }) {
  return (
    <figure class="interspan-diagram" role="img" aria-label={props.label}>
      <div class="interspan-diagram-drawing" innerHTML={props.diagram.svg} />
    </figure>
  );
}
