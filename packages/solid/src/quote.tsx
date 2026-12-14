import type { JSX } from "solid-js";

/** Someone's words at lead size, who said them under. */
export function Quote(props: { by: string; children: JSX.Element }) {
  return (
    <figure class="interspan-quote">
      <blockquote>{props.children}</blockquote>
      <figcaption>{props.by}</figcaption>
    </figure>
  );
}
