import { Show, type JSX } from "solid-js";

/** A prompt composer container: sticks to the foot of the work over a hairline, and hides keyboard hints on touch. */
export function PromptBar(props: {
  /** Stays at the foot of the work while it scrolls. */
  sticky?: boolean;
  /** What is sent with it, over the words. */
  attachments?: JSX.Element;
  /** Its buttons. */
  actions?: JSX.Element;
  /** Keys that help, hidden on touch. */
  hint?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <div class="interspan-promptbar" data-sticky={props.sticky ? "true" : undefined}>
      <div class="interspan-promptbar-body">
        {props.children}
        {props.attachments}
        <Show when={props.actions}>
          <div class="interspan-promptbar-actions">{props.actions}</div>
        </Show>
        <Show when={props.hint}>
          <div class="interspan-promptbar-hint">{props.hint}</div>
        </Show>
      </div>
    </div>
  );
}
