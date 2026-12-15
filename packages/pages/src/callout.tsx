import type { ReactNode } from "react";

export type CalloutTone = "note" | "tip" | "warning" | "error" | "success";
const CALLOUT_KIND: Record<CalloutTone, string> = { note: "Note", tip: "Tip", warning: "Warning", error: "Error", success: "Good to know" };

/** A note beside the text. One word says what kind it is, in the color of its meaning. It is a note, not a landmark: role="note". */
/** `action`: one Button that answers the note, such as Reload or Restore, after the words. */
export function Callout(props: {
  tone: CalloutTone;
  /** The word above, in the tone's color: the tone's own word when left out, the matter in a few words ("Out of credits"),
   * or false for none when the words say it all. */
  kind?: string | false;
  action?: ReactNode;
  children: ReactNode;
}) {
  const kind = props.kind ?? CALLOUT_KIND[props.tone];
  return (
    <div className="interspan-callout" role="note" data-tone={props.tone}>
      {kind === false ? null : <div className="interspan-callout-kind">{kind}</div>}
      {props.children}
      {props.action ? <div className="interspan-callout-action">{props.action}</div> : null}
    </div>
  );
}
