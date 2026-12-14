import { Show } from "solid-js";
import { CopyButton, CopyCode } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";

/**
 * A name from code inside a sentence.
 * With `copy` a click copies it: `copy` alone copies what is shown, a string copies that string instead.
 */
export function Code(props: { children: string; copy?: true | string }) {
  return (
    <Show when={props.copy} fallback={<code class="interspan-code">{props.children}</code>}>
      <CopyCode text={props.copy === true ? props.children : (props.copy as string)}>{props.children}</CopyCode>
    </Show>
  );
}

/** Lines of code on a wash, with a button that copies them. A `title` names the file they belong in. */
export function CodeBlock(props: { code: string; title?: string }) {
  return (
    <div class="interspan-code-block" data-titled={props.title ? "" : undefined}>
      <Show when={props.title}>
        <div class="interspan-code-title">{props.title}</div>
      </Show>
      <pre class="interspan-scroll" data-axis="x">
        <code>{props.code}</code>
      </pre>
      <ScrollThumb axis="x" />
      <CopyButton text={props.code} />
    </div>
  );
}
