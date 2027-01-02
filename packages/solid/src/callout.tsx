import { children, Show, type JSX } from "solid-js";
import { passThrough, type DataProps } from "./flag";
import { say } from "./words";

export type CalloutTone = "note" | "tip" | "attention" | "warning" | "error" | "success";
const CALLOUT_KIND: Record<CalloutTone, "Note" | "Tip" | "Needs you" | "Warning" | "Error" | "Good to know"> = { note: "Note", tip: "Tip", attention: "Needs you", warning: "Warning", error: "Error", success: "Good to know" };

/** A note beside the text. One word says what kind it is, in the color of its meaning. It is a note, not a landmark: role="note".
 * `action`: one Button that answers the note, such as Reload or Restore, after the words. Any data-* attribute is passed on
 * to its root, for analytics. */
export function Callout(
  props: {
    /** What it means, which picks its color. */
    tone: CalloutTone;
    /** One Button after the words. */
    action?: JSX.Element;
    children: JSX.Element;
  } & (
    | {
        /** The word above, in the tone's color: the tone's own word when left out, or the matter in a few words ("Out of credits"). */
        kind?: string;
        /** A mark before the word, in the tone's color, read by no one: the word says it. */
        icon?: JSX.Element;
      }
    | {
        /** No word, when the words say it all. A mark stands before a word, so it goes too. */
        kind: false;
        icon?: never;
      }
  ) &
    DataProps,
) {
  const action = children(() => props.action);
  const icon = children(() => props.icon);
  const kind = () => props.kind ?? say(CALLOUT_KIND[props.tone]);
  const body = children(() => props.children);
  // Words written straight in (a sentence, or a sentence with a link in it) are one line of text, not loose parts.
  const isWords = () => body.toArray().some((child) => typeof child === "string" || typeof child === "number");
  return (
    <div {...passThrough(props)} class="interspan-callout" role="note" data-tone={props.tone}>
      <Show when={kind() !== false}>
        <Show when={icon()} fallback={<div class="interspan-callout-kind">{kind()}</div>}>
          <div class="interspan-callout-head">
            <span class="interspan-callout-icon" aria-hidden="true">
              {icon()}
            </span>
            <div class="interspan-callout-kind">{kind()}</div>
          </div>
        </Show>
      </Show>
      <Show when={isWords()} fallback={body()}>
        <div class="interspan-callout-text">{body()}</div>
      </Show>
      <Show when={action()}>
        <div class="interspan-callout-action">{action()}</div>
      </Show>
    </div>
  );
}
