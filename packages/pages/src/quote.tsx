import type { ReactNode } from "react";

/** Someone's words at lead size, who said them under. */
export function Quote(props: { by: string; children: ReactNode }) {
  return (
    <figure className="interspan-quote">
      <blockquote>{props.children}</blockquote>
      <figcaption>{props.by}</figcaption>
    </figure>
  );
}
