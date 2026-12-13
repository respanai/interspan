import { CopyButton, CopyCode } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";

/**
 * A name from code inside a sentence.
 * With `copy` a click copies it: `copy` alone copies what is shown, a string copies that string instead.
 */
export function Code(props: { children: string; copy?: true | string }) {
  if (props.copy) return <CopyCode text={props.copy === true ? props.children : props.copy}>{props.children}</CopyCode>;
  return <code className="interspan-code">{props.children}</code>;
}

/** Lines of code on a wash, with a button that copies them. A `title` names the file they belong in. */
export function CodeBlock(props: { code: string; title?: string }) {
  return (
    <div className="interspan-code-block" data-titled={props.title ? "" : undefined}>
      {props.title ? <div className="interspan-code-title">{props.title}</div> : null}
      <pre className="interspan-scroll" data-axis="x">
        <code>{props.code}</code>
      </pre>
      <ScrollThumb axis="x" />
      <CopyButton text={props.code} />
    </div>
  );
}
