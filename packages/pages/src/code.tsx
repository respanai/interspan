import type { CSSProperties } from "react";
import { CopyButton, CopyCode } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";
import { codeColors, codeText, type HighlightedCode } from "./code-types";

/**
 * A name from code inside a sentence.
 * With `copy` a click copies it: `copy` alone copies what is shown, a string copies that string instead.
 */
export function Code(props: { children: string; copy?: true | string }) {
  if (props.copy) return <CopyCode text={props.copy === true ? props.children : props.copy}>{props.children}</CopyCode>;
  return <code className="interspan-code">{props.children}</code>;
}

/** The lines inside a block: the text as it is, or in its colors once `highlight` has colored it. */
export function CodeLines(props: { code: string | HighlightedCode }) {
  const code = props.code;
  if (typeof code === "string") return <code>{code}</code>;
  return (
    <code>
      {code.lines.map((line, i) => (
        <span key={i}>
          {i > 0 ? "\n" : null}
          {line.map((token, j) =>
            token.color ? (
              <span key={j} style={{ color: token.color }}>
                {token.text}
              </span>
            ) : (
              token.text
            ),
          )}
        </span>
      ))}
    </code>
  );
}

/** A colored block's theme, as custom properties on the block. */
export const codeStyle = (code: string | HighlightedCode) => codeColors(code) as CSSProperties | undefined;

/**
 * Lines of code on a wash, with a button that copies them. A `title` names the file they belong in. `code` is the lines as
 * one string, or colored by `highlight` from interspan/highlight.
 */
export function CodeBlock(props: { code: string | HighlightedCode; title?: string }) {
  return (
    <div className="interspan-code-block" data-titled={props.title ? "" : undefined} style={codeStyle(props.code)}>
      {props.title ? <div className="interspan-code-title">{props.title}</div> : null}
      <pre className="interspan-scroll" data-axis="x">
        <CodeLines code={props.code} />
      </pre>
      <ScrollThumb axis="x" />
      <CopyButton text={codeText(props.code)} />
    </div>
  );
}
