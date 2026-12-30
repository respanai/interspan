import type { ReactNode } from "react";

/** A prompt composer container: sticks to the foot of the work over a hairline, and hides keyboard hints on touch. */
export function PromptBar(props: {
  /** Stays at the foot of the work while it scrolls. */
  sticky?: boolean;
  /** What is sent with it, over the words. */
  attachments?: ReactNode;
  /** Its buttons. */
  actions?: ReactNode;
  /** Keys that help, hidden on touch. */
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="interspan-promptbar" data-sticky={props.sticky ? "true" : undefined}>
      <div className="interspan-promptbar-body">
        {props.children}
        {props.attachments}
        {props.actions && <div className="interspan-promptbar-actions">{props.actions}</div>}
        {props.hint && <div className="interspan-promptbar-hint">{props.hint}</div>}
      </div>
    </div>
  );
}
