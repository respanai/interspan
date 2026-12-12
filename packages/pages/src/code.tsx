import { CopyButton, CopyCode } from "./copy-button";

/**
 * A name from code inside a sentence.
 * With `copy` a click copies it: `copy` alone copies what is shown, a string copies that string instead.
 */
export function Code(props: { children: string; copy?: true | string }) {
  if (props.copy) return <CopyCode text={props.copy === true ? props.children : props.copy}>{props.children}</CopyCode>;
  return <code className="interspan-code">{props.children}</code>;
}

/** Lines of code on a wash, with a button that copies them. */
export function CodeBlock(props: { code: string }) {
  return (
    <div className="interspan-code-block">
      <pre>
        <code>{props.code}</code>
      </pre>
      <CopyButton text={props.code} />
    </div>
  );
}
