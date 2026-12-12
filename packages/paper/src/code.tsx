import { CopyButton } from "./copy-button";

/** A name from code inside a sentence. */
export function Code(props: { children: string }) {
  return <code className="paper-code">{props.children}</code>;
}

/** Lines of code on a wash, with a button that copies them. */
export function CodeBlock(props: { code: string }) {
  return (
    <div className="paper-code-block">
      <pre>
        <code>{props.code}</code>
      </pre>
      <CopyButton text={props.code} />
    </div>
  );
}

/** A key to press. */
export function Kbd(props: { children: string }) {
  return <kbd className="paper-kbd">{props.children}</kbd>;
}
