import type { CSSProperties, ReactNode } from "react";
import { CopyButton, CopyCode } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";
import { codeColors, codeHtml, codeText, type HighlightedCode } from "./code-types";

/** The words in a chip, with the "…" of a shortened value in the text face. */
const cut = (text: string): ReactNode =>
  text.includes("…") ? text.split(/(…)/).map((part, i) => (part === "…" ? <span key={i} className="interspan-code-cut">…</span> : part)) : text;

/**
 * A name from code inside a sentence.
 * With `copy` a click copies it: `copy` alone copies what is shown, a string copies that string instead.
 */
export function Code(props: {
  children: string;
  /** A press copies it: true copies what is shown, a string copies that. */
  copy?: true | string;
}) {
  if (props.copy) return <CopyCode text={props.copy === true ? props.children : props.copy}>{cut(props.children)}</CopyCode>;
  return <code className="interspan-code">{cut(props.children)}</code>;
}

/** The lines inside a block: the text as it is, or in its colors once `highlight` has colored it. */
export function CodeLines(props: { code: string | HighlightedCode }) {
  const code = props.code;
  if (typeof code === "string") return <code>{code}</code>;
  return <code dangerouslySetInnerHTML={{ __html: codeHtml(code) }} />;
}

/** A colored block's theme, as custom properties on the block. */
export const codeStyle = (code: string | HighlightedCode) => codeColors(code) as CSSProperties | undefined;

/**
 * Lines of code on a wash, with a button that copies them. A `title` names the file they belong in. `code` is the lines as
 * one string, or colored by `highlight` from interspan/highlight. `wrap` is for one long value, such as a key: all of it shows.
 */
export function CodeBlock(props: {
  /** The lines as one string, or colored by `highlight`. */
  code: string | HighlightedCode;
  title?: string;
  /** Long lines break instead of scrolling. For one long value, such as a key. */
  wrap?: boolean;
}) {
  return (
    <div className="interspan-code-block" data-titled={props.title ? "" : undefined} data-wrap={props.wrap ? "" : undefined} style={codeStyle(props.code)}>
      {props.title ? <div className="interspan-code-title">{props.title}</div> : null}
      <pre className="interspan-scroll" data-axis="x">
        <CodeLines code={props.code} />
      </pre>
      <ScrollThumb axis="x" />
      <CopyButton text={codeText(props.code)} />
    </div>
  );
}
