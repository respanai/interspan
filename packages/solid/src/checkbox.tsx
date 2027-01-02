import { createEffect, createUniqueId, Show, untrack, type JSX } from "solid-js";
import { AfterName, type NameTag } from "./badge";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { onFormReset } from "./own-value";
import { validity } from "./validity";

/**
 * A box to tick beside what it means, and a place for one error. The whole line is pressed.
 * Give `checked` and `onChange` to own it, or `defaultChecked` to let the box keep it.
 */
export function Checkbox(
  props: {
    /** What it is, in a few words. Read out where it is not shown. */
    label: string;
    /** A mark before the label, as a person's Avatar. */
    icon?: JSX.Element;
    /** Right after the label, for a person: what to know of them, as OOO. */
    tag?: NameTag;
    /** What a form sends it as. */
    name: string;
    /** Left out, the page decides: small in an app or screen Page, large elsewhere. large for a form; small for a row of small controls, a small button high with label-size words. */
    size?: "small" | "large";
    /** The form can't be sent without it. */
    required?: boolean;
    /** Shown but not pressable: the words go faint and the box is dashed. */
    disabled?: boolean;
    /** What is wrong, in a few words. It turns the box red and is read out. */
    error?: string;
    /** One line under it on what it does or how it is used. An error takes its place. */
    hint?: string;
    /** Runs when focus leaves it. */
    onBlur?: () => void;
    ref?: HTMLInputElement | ((el: HTMLInputElement) => void);
    /** The label is read out but not shown, where a column name or the row already says what the box turns on: a cell of a table, a row of keys. */
    hideLabel?: boolean;
  } & (
    | {
        /** mixed: some of what the box stands for is on, as over a list of others. A press turns it all on. */
        checked: boolean | "mixed";
        /** Runs with the new value. */
        onChange: (checked: boolean) => void;
        defaultChecked?: never;
      }
    | {
      checked?: never;
      /** Runs with the new value. */
      onChange?: (checked: boolean) => void;
      /** Whether it starts on, when it keeps its own state. */
      defaultChecked?: boolean;
    }
  ) &
    ControlPassThroughProps,
) {
  const id = createUniqueId();
  const { error, onInvalid, clear } = validity(() => props.name, () => props.error);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const initial = untrack(() => props.defaultChecked);
  let input!: HTMLInputElement;
  return (
    <div class="interspan-choice" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)} data-invalid={flag(!!error())} data-hint={flag(!error() && !!props.hint)}>
      <label class="interspan-choice-option">
        <input
          {...passThrough(props)}
          ref={(el) => {
            input = el;
            createEffect(() => (el.indeterminate = props.checked === "mixed"));
            onFormReset(() => el, () => (el.checked = props.checked === undefined ? (initial ?? false) : props.checked === true));
            if (typeof props.ref === "function") props.ref(el);
          }}
          type="checkbox"
          name={props.name}
          required={props.required}
          disabled={props.disabled}
          checked={props.checked === undefined ? initial : props.checked === true}
          onChange={() => {
            props.onChange?.(input.checked);
            // The page may not take the change: the box shows what the page holds.
            if (props.checked === undefined) return;
            input.checked = props.checked === true;
            input.indeterminate = props.checked === "mixed";
          }}
          onInput={clear}
          onInvalid={(e) => onInvalid(e)}
          aria-invalid={error() ? true : undefined}
          aria-describedby={describedBy(props, error() ? errorId : props.hint ? hintId : undefined)}
          onBlur={() => props.onBlur?.()}
        />
        <Show when={props.icon}><span class="interspan-choice-icon">{props.icon}</span></Show>
        <span class={props.hideLabel ? "interspan-visually-hidden" : undefined}>{props.label}</span>
        <AfterName tag={props.tag} />
      </label>
      <Show when={error()}>
        <p class="interspan-field-error" id={errorId} role="alert">
          {error()}
        </p>
      </Show>
      <Show when={!error() && props.hint}>
        <p class="interspan-field-hint" id={hintId}>
          {props.hint}
        </p>
      </Show>
    </div>
  );
}
