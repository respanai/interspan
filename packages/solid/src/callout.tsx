import { children, Show, type JSX } from "solid-js";

export type CalloutTone = "note" | "tip" | "warning" | "error" | "success";
const CALLOUT_KIND: Record<CalloutTone, string> = { note: "Note", tip: "Tip", warning: "Warning", error: "Error", success: "Good to know" };

/** A note beside the text. One word says what kind it is, in the color of its meaning. It is a note, not a landmark: role="note".
 * `action`: one Button that answers the note, such as Reload or Restore, after the words. */
export function Callout(props: {
  tone: CalloutTone;
  /** The word above, in the tone's color: the tone's own word when left out, the matter in a few words ("Out of credits"),
   * or false for none when the words say it all. */
  kind?: string | false;
  action?: JSX.Element;
  children: JSX.Element;
}) {
  const action = children(() => props.action);
  const kind = () => props.kind ?? CALLOUT_KIND[props.tone];
  return (
    <div class="interspan-callout" role="note" data-tone={props.tone}>
      <Show when={kind() !== false}>
        <div class="interspan-callout-kind">{kind()}</div>
      </Show>
      {props.children}
      <Show when={action()}>
        <div class="interspan-callout-action">{action()}</div>
      </Show>
    </div>
  );
}
