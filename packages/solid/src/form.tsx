import { Show, type JSX } from "solid-js";

/**
 * A form, set out for you: its fields one under another 24 apart, its buttons in a row 40 under the last field, the one it
 * is for first, and an optional line under them (a way to the other door, say). Put its fields in as children and its
 * buttons in `actions`; the page never picks a gap. `action` takes what a form's action does: an address.
 */
export function Form(props: {
  action?: string;
  onSubmit?: JSX.EventHandler<HTMLFormElement, SubmitEvent>;
  id?: string;
  /** Buttons, the submit first. A single large primary fills the width. */
  actions: JSX.Element;
  /** One line under the buttons, in label text like the buttons, secondary. */
  note?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <form class="interspan-form" action={props.action} onSubmit={(e) => props.onSubmit?.(e)} id={props.id}>
      <div class="interspan-form-fields">{props.children}</div>
      <div class="interspan-form-actions">{props.actions}</div>
      <Show when={props.note}>
        <p class="interspan-form-note">{props.note}</p>
      </Show>
    </form>
  );
}
