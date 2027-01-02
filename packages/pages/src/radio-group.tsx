"use client";
import { useId, type ReactNode } from "react";
import { AfterName, type NameTag } from "./badge";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { useValidity } from "./validity";

/** `description` says what the choice means, under its label. `disabled` keeps one choice shown but not pressable. `tag`: what to know of a person, right after the label. `icon`: a mark before the label, as a person's Avatar. */
export type RadioOption = { value: string; label: string; icon?: ReactNode; tag?: NameTag; description?: string; disabled?: boolean };

/**
 * A label over a few choices, one of which is picked, and a place for one error. Each whole line is pressed.
 * When any option has a `description`, the options stand further apart, so each reads as one with its words.
 * Arrow keys move the choice, as browsers do. Give `value` and `onChange` to own it, or `defaultValue` to let the group keep it.
 */
export function RadioGroup(
  props: {
    /** What it is, in a few words. Read out where it is not shown. */
    label: string;
    /** What a form sends it as. */
    name: string;
    /** What can be chosen, in order. */
    options: RadioOption[];
    /** The form can't be sent without it. */
    required?: boolean;
    /** Left out, the page decides: small in an app or screen Page, large elsewhere. large for a form; small for a row of small controls, a small button high with label-size words. */
    size?: "small" | "large";
    /** Shown but not pressable: the words go faint and the circles are dashed. */
    disabled?: boolean;
    /** What is wrong, in a few words. It turns the circles red and is read out. */
    error?: string;
    /** One line under it on what it does or how it is used. An error takes its place. */
    hint?: string;
    /** Runs when focus leaves it. */
    onBlur?: () => void;
  } & (
    | {
      /** What it holds, when the page owns it. */
      value: string;
      /** Runs with the new value. */
      onChange: (value: string) => void;
      defaultValue?: never;
    }
    | {
      value?: never;
      /** Runs with the new value. */
      onChange?: (value: string) => void;
      /** What it starts with, when it keeps its own. */
      defaultValue?: string;
    }
  ) &
    ControlPassThroughProps,
) {
  const id = useId();
  const { error, onInvalid, clear } = useValidity(props.name, props.error);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const wordsId = (option: RadioOption, part: "label" | "description") => `${id}-${option.value}-${part}`;
  return (
    <fieldset
      {...passThrough(props)}
      className="interspan-choice"
      role="radiogroup"
      data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}
      disabled={props.disabled}
      data-described={flag(props.options.some((option) => option.description))}
      data-invalid={flag(!!error)}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(props, error ? errorId : props.hint ? hintId : undefined)}
      data-hint={flag(!error && !!props.hint)}
      onBlur={(e) => e.currentTarget.contains(e.relatedTarget) || props.onBlur?.()}
    >
      <legend>{props.label}</legend>
      {props.options.map((option) => (
        <label key={option.value} className="interspan-choice-option">
          <input
            type="radio"
            name={props.name}
            value={option.value}
            required={props.required}
            disabled={option.disabled}
            aria-labelledby={option.description ? wordsId(option, "label") : undefined}
            aria-describedby={option.description ? wordsId(option, "description") : undefined}
            checked={props.value === undefined ? undefined : props.value === option.value}
            defaultChecked={props.value === undefined ? props.defaultValue === option.value : undefined}
            onInput={clear}
            onInvalid={(e) => onInvalid(e)}
            onChange={props.onChange && ((e) => e.currentTarget.checked && props.onChange?.(option.value))}
          />
          {option.icon ? <span className="interspan-choice-icon">{option.icon}</span> : null}
          <span id={wordsId(option, "label")}>{option.label}</span>
          <AfterName tag={option.tag} />
          {option.description ? (
            <span className="interspan-choice-description" id={wordsId(option, "description")}>
              {option.description}
            </span>
          ) : null}
        </label>
      ))}
      {error ? (
        <p className="interspan-field-error" id={errorId} role="alert">
          {error}
        </p>
      ) : props.hint ? (
        <p className="interspan-field-hint" id={hintId}>
          {props.hint}
        </p>
      ) : null}
    </fieldset>
  );
}
