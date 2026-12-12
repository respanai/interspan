import type { ReactNode } from "react";

export type CalloutTone = "note" | "warning" | "error" | "success";
const CALLOUT_KIND: Record<CalloutTone, string> = { note: "Note", warning: "Warning", error: "Error", success: "Good to know" };

/** A note beside the text. One word says what kind it is, in the color of its meaning. */
export function Callout(props: { tone: CalloutTone; children: ReactNode }) {
  return (
    <aside className="interspan-callout" data-tone={props.tone}>
      <div className="interspan-callout-kind">{CALLOUT_KIND[props.tone]}</div>
      {props.children}
    </aside>
  );
}
