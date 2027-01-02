"use client";
import { useId, type ReactNode, type Ref } from "react";
import { AfterName, type NameTag } from "./badge";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { giveRef } from "./own-value";
import { useValidity } from "./validity";

/**
 * A box to tick beside what it means, and a place for one error. The whole line is pressed.
 * Give `checked` and `onChange` to own it, or `defaultChecked` to let the box keep it.
 */
export function Checkbox(
  props: {
    /** What it is, in a few words. Read out where it is not shown. */
    label: string;
    /** A mark before the label, as a person's Avatar. */
    icon?: ReactNode;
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
    ref?: Ref<HTMLInputElement>;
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
  const id = useId();
  const { error, onInvalid, clear } = useValidity(props.name, props.error);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <div className="interspan-choice" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)} data-invalid={flag(!!error)} data-hint={flag(!error && !!props.hint)}>
      <label className="interspan-choice-option">
        <input
          {...passThrough(props)}
          type="checkbox"
          name={props.name}
          required={props.required}
          disabled={props.disabled}
          ref={(el) => {
            if (el) el.indeterminate = props.checked === "mixed";
            giveRef(props.ref, el);
          }}
          checked={props.checked === undefined ? undefined : props.checked === true}
          defaultChecked={props.defaultChecked}
          onChange={props.onChange && ((e) => props.onChange?.(e.currentTarget.checked))}
          onInput={clear}
          onInvalid={(e) => onInvalid(e)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(props, error ? errorId : props.hint ? hintId : undefined)}
          onBlur={() => props.onBlur?.()}
        />
        {props.icon ? <span className="interspan-choice-icon">{props.icon}</span> : null}
        <span className={props.hideLabel ? "interspan-visually-hidden" : undefined}>{props.label}</span>
        <AfterName tag={props.tag} />
      </label>
      {error ? (
        <p className="interspan-field-error" id={errorId} role="alert">
          {error}
        </p>
      ) : props.hint ? (
        <p className="interspan-field-hint" id={hintId}>
          {props.hint}
        </p>
      ) : null}
    </div>
  );
}
