import { Show, type JSX } from "solid-js";

/** A prompt composer container: sticks to the foot of the work over a hairline, and hides keyboard hints on touch. */
export function PromptBar(props: {
  sticky?: boolean;
  attachments?: JSX.Element;
  actions?: JSX.Element;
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
