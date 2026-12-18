"use client";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { DateInput } from "./date-input";
import { flag, passThrough, type FieldPassThroughProps } from "./flag";
import { useFieldError } from "./field-error";

type Common = {
  /** Left out, the page decides: small in an app or screen Page, large elsewhere. large in a form; small beside small buttons, as in a filter row. Same heights as Button. */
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
  /** Fills what holds it, however wide. Without it a field stops at four columns of the grid (672). For a search over a
   *  list, or the fields of a framed panel, where everything around ends on the holder's edge. */
  fill?: boolean;
  /** The label is read out but not shown, where a column name or a heading already says what goes here: a cell of a table, a search above a list. */
  hideLabel?: boolean;
  /** The most characters it takes. */
  maxLength?: number;
  autoFocus?: boolean;
  /** Runs when focus leaves the field, as when a value is checked once it is written. */
  onBlur?: () => void;
  /** Keys pressed in the field, as Escape to cancel an edit in place. */
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
} & (
  | { value: string; onChange: (value: string) => void; defaultValue?: never }
  | { value?: never; onChange?: never; defaultValue?: string }
) &
  (
    | {
        /** A mark inside the box before the words, as a magnifier on a search: at the icon size of a button beside it, in
         *  the muted ink, and read by no one. It takes the place a unit before the value would, so it goes with a unit
         *  after only. */
        icon: ReactNode;
        /** A unit set beside the value, inside the box: "×" or "%" after it. */
        unit?: { text: string; side: "after" };
      }
    | {
        icon?: never;
        /** A unit set beside the value, inside the box: "$" before it, "×" or "%" after it. */
        unit?: { text: string; side: "before" | "after" };
      }
  );

/** A date's box is a button that opens a month: it takes nothing passed on. */
type NoPassThrough = { [Key in keyof FieldPassThroughProps as Key extends `data-${string}` ? never : Key]?: never };

type Line = { multiline?: false; ref?: Ref<HTMLInputElement>; autoComplete?: string } & (
  | ({ type?: "text" | "email" | "url" | "search" | "password" | "time";
      /** The keys a phone shows: numeric for whole numbers, decimal for amounts. The value stays text. */
      inputMode?: "numeric" | "decimal";
      min?: never; max?: never; step?: never } & FieldPassThroughProps)
  | ({ /** A number with steps; the value is still the text written. */
      type: "number"; min?: number; max?: number; step?: number | "any"; inputMode?: never } & FieldPassThroughProps)
  | ({ /** date opens the system's own month to pick from; the value is yyyy-mm-dd. */
      type: "date"; inputMode?: never; min?: never; max?: never; step?: never } & NoPassThrough)
);
type Lines = { multiline: true; type?: never; autoComplete?: never; inputMode?: never; min?: never; max?: never; step?: never; icon?: never;
  ref?: Ref<HTMLTextAreaElement> } & FieldPassThroughProps;

/**
 * A label, a box to write in and a place for one error.
 * A `hint` under it says what to write; an error takes its place. `disabled` shows a value that cannot change here.
 * Give `value` and `onChange` to own what is written, or `defaultValue` to let the field keep it. `multiline` grows with the text.
 * `icon` sets a mark before the words, as a search's magnifier. A search that suggests as it is written passes role,
 * aria-* and enterKeyHint on to its input, typed (FieldPassThroughProps), and so does any data-* attribute.
 * A text field matches :focus-visible on a click too, so the field tells keyboard focus apart itself: only focus that did
 * not start with a press on the field draws the heavier rule.
 */
export function Field({ ref, ...props }: Common & (Line | Lines)) {
  const id = useId();
  const error = useFieldError(props.name, props.error);
  const isPressing = useRef(false);
  const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  // What was passed on comes first, so the field's own attributes win.
  const shared = {
    ...passThrough(props),
    role: props.role,
    enterKeyHint: props.enterKeyHint,
    id,
    name: props.name,
    placeholder: props.placeholder,
    required: props.required,
    disabled: props.disabled,
    value: props.value,
    defaultValue: props.defaultValue,
    onChange: props.onChange && ((e: { currentTarget: { value: string } }) => props.onChange?.(e.currentTarget.value)),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : props.hint ? hintId : undefined,
    onFocus: () => {
      setIsKeyboardFocus(!isPressing.current);
      isPressing.current = false;
    },
    onBlur: () => {
      setIsKeyboardFocus(false);
      props.onBlur?.();
    },
    onKeyDown: props.onKeyDown,
    maxLength: props.maxLength,
    autoFocus: props.autoFocus,
  };
  return (
    <div
      className="interspan-field"
      data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}
      data-invalid={flag(!!error)}
      data-keyboard-focus={flag(isKeyboardFocus)}
      data-mono={flag(props.mono)}
      data-fill={flag(props.fill)}
      data-unit={props.unit?.side}
      data-icon={flag(!!props.icon)}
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
          isInvalid={!!error}
          onFocus={shared.onFocus}
          onBlur={shared.onBlur}
        />
      ) : props.multiline ? (
        <textarea {...shared} ref={ref as Ref<HTMLTextAreaElement>} rows={1} />
      ) : (
        <input
          {...shared}
          ref={ref as Ref<HTMLInputElement>}
          type={props.type ?? "text"}
          autoComplete={props.autoComplete}
          inputMode={props.inputMode}
          min={props.min}
          max={props.max}
          step={props.step}
        />
      )}
      {props.icon ? (
        <span className="interspan-field-icon" aria-hidden="true">
          {props.icon}
        </span>
      ) : null}
      {props.unit && !props.multiline ? (
        <span className="interspan-field-unit" aria-hidden="true">
          {props.unit.text}
        </span>
      ) : null}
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
