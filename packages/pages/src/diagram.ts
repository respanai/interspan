// interspan/diagram: Mermaid diagrams (https://mermaid.js.org), apart from the pages entry so a project with no diagram
// installs nothing. Optional: `npm i mermaid`, then pass the result to Diagram. Mermaid 13 draws without a browser, so a
// diagram can be drawn on the server or at build time and reach the page as finished SVG: nothing loads, nothing shifts.
// Its colors are custom properties that diagram.css sets from the tokens, so one drawing serves both modes.
import mermaid from "mermaid";
import type { DrawnDiagram } from "./code-types";

export type { DrawnDiagram } from "./code-types";

/** Laid out in Inter at the body size, so text is measured as it shows, with the spacing of a page rather than a poster. */
const CONFIG = {
  theme: "base",
  fontFamily: "Inter",
  fontSize: 14,
  themeVariables: { fontSize: "14px" },
  flowchart: { nodeSpacing: 32, rankSpacing: 32 },
} as const;

/** Draws a diagram from its Mermaid source, such as a ```mermaid fence. Source Mermaid cannot read throws, naming the error. */
export async function drawDiagram(code: string): Promise<DrawnDiagram> {
  const { svg, width, height } = await mermaid.render(undefined as unknown as string, code, { config: CONFIG });
  // Diagram names the figure; the drawing inside is its picture, not a second image.
  return { svg: svg.replace(/\srole="img"/, ' aria-hidden="true"'), width, height };
}
