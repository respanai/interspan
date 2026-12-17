import { For, Show, type JSX } from "solid-js";
import { CopyButton, CopyCode } from "./copy-button";
import { ScrollThumb } from "./scroll-thumb";
import { codeColors, codeText, type HighlightedCode } from "./code-types";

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

/** The lines inside a block: the text as it is, or in its colors once `highlight` has colored it. */
export function CodeLines(props: { code: string | HighlightedCode }) {
  return (
    <Show when={typeof props.code !== "string" && props.code} fallback={<code>{props.code as string}</code>}>
      {(code) => (
        <code>
          <For each={code().lines}>
            {(line, i) => (
              <span>
                {i() > 0 ? "\n" : null}
                <For each={line}>{(token) => (token.color ? <span style={{ color: token.color }}>{token.text}</span> : token.text)}</For>
              </span>
            )}
          </For>
        </code>
      )}
    </Show>
  );
}

/** A colored block's theme, as custom properties on the block. */
export const codeStyle = (code: string | HighlightedCode) => codeColors(code) as JSX.CSSProperties | undefined;

/**
 * Lines of code on a wash, with a button that copies them. A `title` names the file they belong in. `code` is the lines as
 * one string, or colored by `highlight` from @interspan/solid/highlight.
 */
export function CodeBlock(props: { code: string | HighlightedCode; title?: string }) {
  return (
    <div class="interspan-code-block" data-titled={props.title ? "" : undefined} style={codeStyle(props.code)}>
      <Show when={props.title}>
        <div class="interspan-code-title">{props.title}</div>
      </Show>
      <pre class="interspan-scroll" data-axis="x">
        <CodeLines code={props.code} />
      </pre>
      <ScrollThumb axis="x" />
      <CopyButton text={codeText(props.code)} />
    </div>
  );
}
