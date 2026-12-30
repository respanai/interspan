import type { JSX } from "solid-js";
import { say } from "./words";

/** The right way and the wrong way, side by side: Do first, then Don't. Each is live, in a plain frame of equal height, under
 * one word and its mark in the verdict's color. On a phone Don't follows Do. */
export function Compare(props: {
  /** The right way, live. */
  do: JSX.Element;
  /** The wrong way, live. */
  dont: JSX.Element;
}) {
  return (
    <div class="interspan-compare">
      <figure data-verdict="do">
        <figcaption>{say("Do")}</figcaption>
        <div class="interspan-compare-stage">{props.do}</div>
      </figure>
      <figure data-verdict="dont">
        <figcaption>{say("Don’t")}</figcaption>
        <div class="interspan-compare-stage">{props.dont}</div>
      </figure>
    </div>
  );
}
