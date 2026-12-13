import type { ReactNode } from "react";

/** The right way and the wrong way, side by side: Do first, then Don't. Each is live, in a frame of equal height whose top edge
 * takes the color of its verdict, under one word and its mark. On a phone Don't follows Do. */
export function Compare(props: { do: ReactNode; dont: ReactNode }) {
  return (
    <div className="interspan-compare">
      <figure data-verdict="do">
        <figcaption>Do</figcaption>
        <div className="interspan-compare-stage">{props.do}</div>
      </figure>
      <figure data-verdict="dont">
        <figcaption>Don’t</figcaption>
        <div className="interspan-compare-stage">{props.dont}</div>
      </figure>
    </div>
  );
}
