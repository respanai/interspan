"use client";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { flag } from "./flag";
import { watchEmpty } from "./select-empty";
import { useValidity } from "./validity";

export type SelectOption = { value: string; label: string };

/**
 * A label, one choice from a list and a place for one error, in the same box as a Field. In a toolbar, use Picker.
 * Give `value` and `onChange` to own the choice, or `defaultValue` to let the select keep it.
 * With a `placeholder` nothing is chosen at first, and the placeholder shows muted.
 * A select matches :focus-visible on a click too, so it tells keyboard focus apart itself, like a Field.
 */
export function Select(
  props: {
    /** Left out, the page decides: small in an app or screen Page, large elsewhere. large in a form; small beside small buttons, as in a filter row. Same heights as Button. */
    size?: "small" | "large";
    label: string;
    name: string;
    options: SelectOption[];
    placeholder?: string;
    required?: boolean;
    /** Shown, not chosen: a choice this person may not change. */
    disabled?: boolean;
    /** What is wrong, in a few words. It turns the line red and is read out. */
    error?: string;
    /** The label is read out but not shown, where a column name or a heading already says what goes here. */
    hideLabel?: boolean;
    /** Fills what holds it, however wide, like a Field with `fill`. Without it a select stops at four columns of the grid (672). */
    fill?: boolean;
  } & (
    | { value: string; onChange: (value: string) => void; defaultValue?: never;
        /** In a compact toolbar, show a mark for the selected value. Native options retain their names. */
        valueIcon?: ReactNode }
    | { valueIcon?: never; value?: never; onChange?: never; defaultValue?: string }
  ),
) {
  const id = useId();
  const { error, onInvalid, clear } = useValidity(props.name, props.error);
  const isPressing = useRef(false);
  const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);
  const errorId = `${id}-error`;
  const select = useRef<HTMLSelectElement>(null);
  const isOwned = props.value !== undefined;
  const initial = props.defaultValue ?? (props.placeholder ? "" : props.options[0]?.value);
  useEffect(() => (isOwned || !select.current ? undefined : watchEmpty(select.current)), [isOwned]);
  return (
    <div
      className="interspan-field interspan-select"
      data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}
      data-invalid={flag(!!error)}
      data-keyboard-focus={flag(isKeyboardFocus)}
      data-fill={flag(props.fill)}
      onPointerDown={() => (isPressing.current = true)}
    >
      <label htmlFor={id} className={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <span className="interspan-select-control">
        {props.valueIcon && <span className="interspan-select-mark" aria-hidden="true">{props.valueIcon}</span>}
        <select
          ref={select}
          data-empty={flag((props.value ?? initial) === "")}
          title={props.valueIcon ? props.options.find(option => option.value === props.value)?.label : undefined}
          id={id}
          name={props.name}
          required={props.required}
          disabled={props.disabled}
          value={props.value}
          defaultValue={props.value === undefined ? (props.defaultValue ?? (props.placeholder ? "" : undefined)) : undefined}
          onChange={props.onChange && ((e) => props.onChange?.(e.currentTarget.value))}
          onInput={clear}
          onInvalid={(e) => onInvalid(e)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onFocus={() => {
            setIsKeyboardFocus(!isPressing.current);
            isPressing.current = false;
          }}
          onBlur={() => setIsKeyboardFocus(false)}
        >
          {props.placeholder ? (
            <option value="" disabled>
              {props.placeholder}
            </option>
          ) : null}
          {props.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </span>
      {error ? (
        <p className="interspan-field-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
