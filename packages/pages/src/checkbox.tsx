"use client";
import { useId } from "react";
import { flag } from "./flag";
import { useValidity } from "./validity";

/**
 * A box to tick beside what it means, and a place for one error. The whole line is pressed.
 * Give `checked` and `onChange` to own it, or `defaultChecked` to let the box keep it.
 */
export function Checkbox(
  props: {
    label: string;
    name: string;
    /** Left out, the page decides: small in an app or screen Page, large elsewhere. large for a form; small for a row of small controls, a small button high with label-size words. */
    size?: "small" | "large";
    required?: boolean;
    /** Shown but not pressable: the words go faint and the box is dashed. */
    disabled?: boolean;
    /** What is wrong, in a few words. It turns the box red and is read out. */
    error?: string;
    /** The label is read out but not shown, where a column name or the row already says what the box turns on: a cell of a table, a row of keys. */
    hideLabel?: boolean;
  } & (
    | {
        /** mixed: some of what the box stands for is on, as over a list of others. A press turns it all on. */
        checked: boolean | "mixed";
        onChange: (checked: boolean) => void;
        defaultChecked?: never;
      }
    | { checked?: never; onChange?: never; defaultChecked?: boolean }
  ),
) {
  const id = useId();
  const { error, onInvalid, clear } = useValidity(props.name, props.error);
  const errorId = `${id}-error`;
  return (
    <div className="interspan-choice" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)} data-invalid={flag(!!error)}>
      <label className="interspan-choice-option">
        <input
          type="checkbox"
          name={props.name}
          required={props.required}
          disabled={props.disabled}
          ref={(el) => {
            if (el) el.indeterminate = props.checked === "mixed";
          }}
          checked={props.checked === undefined ? undefined : props.checked === true}
          defaultChecked={props.defaultChecked}
          onChange={props.onChange && ((e) => props.onChange?.(e.currentTarget.checked))}
          onInput={clear}
          onInvalid={(e) => onInvalid(e)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <span className={props.hideLabel ? "interspan-visually-hidden" : undefined}>{props.label}</span>
      </label>
      {error ? (
        <p className="interspan-field-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
