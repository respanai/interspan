import type { ReactNode } from "react";
import { say } from "./words";

/** The right way and the wrong way, side by side: Do first, then Don't. Each is live, in a plain frame of equal height, under
 * one word and its mark in the verdict's color. On a phone Don't follows Do. */
export function Compare(props: {
  /** The right way, live. */
  do: ReactNode;
  /** The wrong way, live. */
  dont: ReactNode;
}) {
  return (
    <div className="interspan-compare">
      <figure data-verdict="do">
        <figcaption>{say("Do")}</figcaption>
        <div className="interspan-compare-stage">{props.do}</div>
      </figure>
      <figure data-verdict="dont">
        <figcaption>{say("Don’t")}</figcaption>
        <div className="interspan-compare-stage">{props.dont}</div>
      </figure>
    </div>
  );
}
