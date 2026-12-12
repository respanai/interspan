/** A name from code inside a sentence. */
export function Code(props: { children: string }) {
  return <code className="paper-code">{props.children}</code>;
}

/** Lines of code on a wash. */
export function CodeBlock(props: { code: string }) {
  return (
    <pre className="paper-codeblock">
      <code>{props.code}</code>
    </pre>
  );
}
