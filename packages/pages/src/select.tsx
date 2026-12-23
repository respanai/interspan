"use client";
import { type ReactNode, type Ref, useId, useLayoutEffect, useRef, useState } from "react";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { giveRef, useFormReset } from "./own-value";
import { useValidity } from "./validity";

const show = (select: HTMLSelectElement, value: string) => {
  select.value = value;
};

export type SelectOption = { value: string; label: string };

/**
 * A label, one choice from a list and a place for one error, in the same box as a Field. In a toolbar, use Picker.
 * Give `value` and `onChange` to own the choice, or `defaultValue` to let the select keep it.
 * With a `placeholder` nothing is chosen at first, and the placeholder shows muted.
 * A value the options don't have shows as it is, and is what the form sends, until someone picks another.
 * A select matches :focus-visible on a click too, so it tells keyboard focus apart itself, like a Field.
 */
export function Select(
  props: {
    /** Left out, the page decides: small in an app or screen Page, large elsewhere. large in a form; small beside small buttons, as in a filter row. Same heights as Button. */
    size?: "small" | "large";
    /** What it is, in a few words. Read out where it is not shown. */
    label: string;
    /** What a form sends it as. */
    name: string;
    /** What can be chosen, in order. */
    options: SelectOption[];
    placeholder?: string;
    /** The form can't be sent without it. */
    required?: boolean;
    /** Shown, not chosen: a choice this person may not change. */
    disabled?: boolean;
    /** What is wrong, in a few words. It turns the line red and is read out. */
    error?: string;
    /** One line under it on what to pick or how it is used. An error takes its place. */
    hint?: string;
    /** Runs when focus leaves it. */
    onBlur?: () => void;
    ref?: Ref<HTMLSelectElement>;
    /** The label is read out but not shown, where a column name or a heading already says what goes here. */
    hideLabel?: boolean;
    /** Fills what holds it, however wide, like a Field with `fill`. Without it a select stops at four columns of the grid (672). */
    fill?: boolean;
  } & (
    | { /** What it holds, when the page owns it. */ value: string; /** Runs with the new value. */ onChange: (value: string) => void; defaultValue?: never;
        /** In a compact toolbar, show a mark for the selected value. Native options retain their names. */
        valueIcon?: ReactNode }
    | {
      valueIcon?: never;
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
  const [select, setSelect] = useState<HTMLSelectElement | null>(null);
  const [own, setOwn] = useState(props.defaultValue);
  // What is chosen: with none given, the placeholder or else the first option, as the browser has it.
  const chosen = props.value ?? own ?? (props.placeholder ? "" : (props.options[0]?.value ?? ""));
  const isUnlisted = (chosen !== "" || !props.placeholder) && !props.options.some((option) => option.value === chosen);
  // The browser puts a reset select on its first option: once it has, the choice is shown again.
  const [resets, setResets] = useState(0);
  useFormReset(select, () => {
    setOwn(props.defaultValue);
    setResets(resets + 1);
  });
  useLayoutEffect(() => {
    if (select && resets) show(select, chosen);
  }, [select, resets, chosen]);
  const { ref } = props;
  useLayoutEffect(() => {
    if (!select) return;
    giveRef(ref, select);
    return () => giveRef(ref, null);
  }, [ref, select]);
  const isPressing = useRef(false);
  const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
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
          data-empty={flag(chosen === "")}
          title={props.valueIcon ? props.options.find(option => option.value === props.value)?.label : undefined}
          {...passThrough(props)}
          ref={setSelect}
          id={id}
          name={props.name}
          required={props.required}
          disabled={props.disabled}
          value={chosen}
          onChange={(e) => {
            if (props.value === undefined) setOwn(e.currentTarget.value);
            props.onChange?.(e.currentTarget.value);
          }}
          onInput={clear}
          onInvalid={(e) => onInvalid(e)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(props, error ? errorId : props.hint ? hintId : undefined)}
          onFocus={() => {
            setIsKeyboardFocus(!isPressing.current);
            isPressing.current = false;
          }}
          onBlur={() => {
            setIsKeyboardFocus(false);
            props.onBlur?.();
          }}
        >
          {props.placeholder ? (
            <option value="" disabled>
              {props.placeholder}
            </option>
          ) : null}
          {isUnlisted ? (
            <option value={chosen} hidden>
              {chosen}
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
      ) : props.hint ? (
        <p className="interspan-field-hint" id={hintId}>
          {props.hint}
        </p>
      ) : null}
    </div>
  );
}
