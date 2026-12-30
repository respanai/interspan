import type { ReactNode } from "react";
import { flag } from "./flag";

/**
 * A form, set out for you: its fields one under another 24 apart, its buttons in a row 40 under the last field, the one it
 * is for first, and an optional line under them (a way to the other door, say). Put its fields in as children and its
 * buttons in `actions`; the page never picks a gap. Every field and button in it takes the Form's size, so a button is
 * never smaller than the fields above it. `action` takes what a form's action does: an address, or a server
 * action that gets the form's data.
 */
export function Form(props: {
  /** Where the form is sent, or what runs with what was written. */
  action?: string | ((data: FormData) => void | Promise<void>);
  /** Runs with what was written. */
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  id?: string;
  /** Left out, the page decides: small in an app or screen Page, large elsewhere. large for a form of its own, small for a few fields inside a dense panel. */
  size?: "small" | "large";
  /** compact keeps fields and actions 16 apart inside an inspector or small panel. */
  density?: "default" | "compact";
  /** Buttons, the submit first. */
  actions: ReactNode;
  /** One line under the buttons, in label text, secondary. Its buttons keep their own size. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <form className="interspan-form" data-density={props.density ?? "default"} action={props.action} onSubmit={props.onSubmit} id={props.id}>
      <div className="interspan-form-fields interspan-sized" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}>{props.children}</div>
      <div className="interspan-form-actions interspan-sized" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}>{props.actions}</div>
      {props.note ? <p className="interspan-form-note">{props.note}</p> : null}
    </form>
  );
}
