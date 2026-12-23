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

/** The Interspan theme's kinds of word. code.css colors each from the tokens. */
const KINDS = new Set(["comment", "punctuation", "keyword", "function", "string", "string-expression", "constant", "parameter", "link"]);
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Colored code as markup, one span per run of color. As a string it costs a page little: thousands of runs would otherwise
 * each be an element the framework sends twice, once as HTML and once to hydrate. A run of the Interspan theme names its kind.
 */
export const codeHtml = (code: HighlightedCode) =>
  code.lines
    .map((line) =>
      line
        .map((token) => {
          if (!token.color) return escape(token.text);
          const kind = /^var\(--interspan-code-token-([a-z-]+)\)$/.exec(token.color)?.[1];
          const open = kind && KINDS.has(kind) ? `<span data-token="${kind}">` : `<span style="color:${token.color.replace(/["<>&;]/g, "")}">`;
          return `${open}${escape(token.text)}</span>`;
        })
        .join(""),
    )
    .join("\n");
