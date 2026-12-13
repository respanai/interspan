"use client";
import { useId, useRef, useState, type Ref } from "react";
import { DateInput } from "./date-input";
import { flag } from "./flag";

type Common = {
  /** large (the default) in a form; small beside small buttons, as in a filter row. Same heights as Button. */
  size?: "small" | "large";
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  /** What is wrong, in a few words. It turns the line red and is read out. */
  error?: string;
  /** One line under the field on what to write or how it is used. An error takes its place. */
  hint?: string;
  /** Shown, not written in: a value fixed once it is made, or one this person may not change. */
  disabled?: boolean;
  /** Set in mono, for a URL, a path or data. */
  mono?: boolean;
  /** The label is read out but not shown, where a column name or a heading already says what goes here: a cell of a table, a search above a list. */
  hideLabel?: boolean;
} & (
  | { value: string; onChange: (value: string) => void; defaultValue?: never }
  | { value?: never; onChange?: never; defaultValue?: string }
);

type Line = { multiline?: false; /** date opens the system's own month to pick from; the value is yyyy-mm-dd. */
  type?: "text" | "email" | "url" | "search" | "password" | "date"; autoComplete?: string; ref?: Ref<HTMLInputElement> };
type Lines = { multiline: true; type?: never; autoComplete?: never; ref?: Ref<HTMLTextAreaElement> };

/**
 * A label, a box to write in and a place for one error.
 * A `hint` under it says what to write; an error takes its place. `disabled` shows a value that cannot change here.
 * Give `value` and `onChange` to own what is written, or `defaultValue` to let the field keep it. `multiline` grows with the text.
 * A text field matches :focus-visible on a click too, so the field tells keyboard focus apart itself: only focus that did
 * not start with a press on the field draws the heavier rule.
 */
export function Field({ ref, ...props }: Common & (Line | Lines)) {
  const id = useId();
  const isPressing = useRef(false);
  const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const shared = {
    id,
    name: props.name,
    placeholder: props.placeholder,
    required: props.required,
    disabled: props.disabled,
    value: props.value,
    defaultValue: props.defaultValue,
    onChange: props.onChange && ((e: { currentTarget: { value: string } }) => props.onChange?.(e.currentTarget.value)),
    "aria-invalid": props.error ? true : undefined,
    "aria-describedby": props.error ? errorId : props.hint ? hintId : undefined,
    onFocus: () => {
      setIsKeyboardFocus(!isPressing.current);
      isPressing.current = false;
    },
    onBlur: () => setIsKeyboardFocus(false),
  };
  return (
    <div
      className="interspan-field"
      data-size={props.size ?? "large"}
      data-invalid={flag(!!props.error)}
      data-keyboard-focus={flag(isKeyboardFocus)}
      data-mono={flag(props.mono)}
      onPointerDown={() => (isPressing.current = true)}
    >
      <label htmlFor={id} className={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      {props.type === "date" ? (
        <DateInput
          id={id}
          name={props.name}
          value={props.value}
          defaultValue={props.defaultValue}
          onChange={props.onChange}
          placeholder={props.placeholder}
          required={props.required}
          disabled={props.disabled}
          describedBy={shared["aria-describedby"]}
          isInvalid={!!props.error}
          onFocus={shared.onFocus}
          onBlur={shared.onBlur}
        />
      ) : props.multiline ? (
        <textarea {...shared} ref={ref as Ref<HTMLTextAreaElement>} rows={1} />
      ) : (
        <input {...shared} ref={ref as Ref<HTMLInputElement>} type={props.type ?? "text"} autoComplete={props.autoComplete} />
      )}
      {props.error ? (
        <p className="interspan-field-error" id={errorId} role="alert">
          {props.error}
        </p>
      ) : props.hint ? (
        <p className="interspan-field-hint" id={hintId}>
          {props.hint}
        </p>
      ) : null}
    </div>
  );
}
