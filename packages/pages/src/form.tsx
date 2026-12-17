import type { ReactNode } from "react";

/**
 * A form, set out for you: its fields one under another 24 apart, its buttons in a row 40 under the last field, the one it
 * is for first, and an optional line under them (a way to the other door, say). Put its fields in as children and its
 * buttons in `actions`; the page never picks a gap. `action` takes what a form's action does: an address, or a server
 * action that gets the form's data.
 */
export function Form(props: {
  action?: string | ((data: FormData) => void | Promise<void>);
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  id?: string;
  /** Buttons, the submit first. A single large primary fills the width. */
  actions: ReactNode;
  /** One line under the buttons, in label text like the buttons, secondary. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <form className="interspan-form" action={props.action} onSubmit={props.onSubmit} id={props.id}>
      <div className="interspan-form-fields">{props.children}</div>
      <div className="interspan-form-actions">{props.actions}</div>
      {props.note ? <p className="interspan-form-note">{props.note}</p> : null}
    </form>
  );
}
