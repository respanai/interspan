// What highlight() and drawDiagram() hand to CodeBlock, CodeGroup and Diagram. Plain data, so code can be colored and
// diagrams drawn wherever is cheapest (on the server, at build time, in a worker) and shown by any framework's components.

/** A run of code in one color. A run with no color takes the block's ink. */
export type CodeToken = { text: string; color?: string };

/** Code colored by `highlight` from interspan/highlight. CodeBlock and CodeGroup take it wherever they take a string. */
export type HighlightedCode = {
  code: string;
  lines: CodeToken[][];
  /** A theme's own wash, ink, muted ink and hairline. The Interspan theme has none: it takes the system's. */
  colors?: { wash: string; ink: string; muted: string; line: string };
};

/** A diagram drawn by `drawDiagram` from interspan/diagram, for Diagram. Its colors are the system's, so it follows the mode. */
export type DrawnDiagram = { svg: string; width: number; height: number };

/** The text of code, colored or not: what Copy copies. */
export const codeText = (code: string | HighlightedCode) => (typeof code === "string" ? code : code.code);

/** A theme's colors as the block's custom properties, or none for the Interspan theme. */
export const codeColors = (code: string | HighlightedCode): Record<string, string> | undefined => {
  if (typeof code === "string" || !code.colors) return undefined;
  const { wash, ink, muted, line } = code.colors;
  return { "--interspan-code-wash": wash, "--interspan-code-ink": ink, "--interspan-code-muted": muted, "--interspan-code-line": line };
};
