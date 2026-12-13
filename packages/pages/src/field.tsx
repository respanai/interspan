"use client";
import { useId, useRef, useState, type Ref } from "react";
import { flag } from "./flag";

type Common = {
  /** small stands beside small buttons (34 at 1440, label-size text); large is a form's (44, body text). Same heights as Button. */
  size: "small" | "large";
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  /** What is wrong, in a few words. It turns the line red and is read out. */
  error?: string;
} & (
  | { value: string; onChange: (value: string) => void; defaultValue?: never }
  | { value?: never; onChange?: never; defaultValue?: string }
);

type Line = { multiline?: false; type?: "text" | "email" | "url" | "search" | "password"; autoComplete?: string; ref?: Ref<HTMLInputElement> };
type Lines = { multiline: true; type?: never; autoComplete?: never; ref?: Ref<HTMLTextAreaElement> };

/**
 * A label, a line to write on and a place for one error.
 * Give `value` and `onChange` to own what is written, or `defaultValue` to let the field keep it. `multiline` grows with the text.
 * A text field matches :focus-visible on a click too, so the field tells keyboard focus apart itself: only focus that did
 * not start with a press on the field draws the heavier rule.
 */
export function Field({ ref, ...props }: Common & (Line | Lines)) {
  const id = useId();
  const isPressing = useRef(false);
  const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);
  const errorId = `${id}-error`;
  const shared = {
    id,
    name: props.name,
    placeholder: props.placeholder,
    required: props.required,
    value: props.value,
    defaultValue: props.defaultValue,
    onChange: props.onChange && ((e: { currentTarget: { value: string } }) => props.onChange?.(e.currentTarget.value)),
    "aria-invalid": props.error ? true : undefined,
    "aria-describedby": props.error ? errorId : undefined,
    onFocus: () => {
      setIsKeyboardFocus(!isPressing.current);
      isPressing.current = false;
    },
    onBlur: () => setIsKeyboardFocus(false),
  };
  return (
    <div
      className="interspan-field"
      data-size={props.size}
      data-invalid={flag(!!props.error)}
      data-keyboard-focus={flag(isKeyboardFocus)}
      onPointerDown={() => (isPressing.current = true)}
    >
      <label htmlFor={id}>{props.label}</label>
      {props.multiline ? (
        <textarea {...shared} ref={ref as Ref<HTMLTextAreaElement>} rows={1} />
      ) : (
        <input {...shared} ref={ref as Ref<HTMLInputElement>} type={props.type ?? "text"} autoComplete={props.autoComplete} />
      )}
      {props.error ? (
        <p className="interspan-field-error" id={errorId} role="alert">
          {props.error}
        </p>
      ) : null}
    </div>
  );
}
