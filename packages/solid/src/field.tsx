import { createSignal, createUniqueId, Match, Show, Switch, untrack } from "solid-js";
import { DateInput } from "./date-input";
import { flag } from "./flag";
import { fieldError } from "./field-error";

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
  /** Fills what holds it, however wide. Without it a field stops at four columns of the grid (672). For a search over a
   *  list, or the fields of a framed panel, where everything around ends on the holder's edge. */
  fill?: boolean;
  /** The label is read out but not shown, where a column name or a heading already says what goes here: a cell of a table, a search above a list. */
  hideLabel?: boolean;
  /** A unit set beside the value, inside the box: "$" before it, "×" or "%" after it. */
  unit?: { text: string; side: "before" | "after" };
  /** The most characters it takes. */
  maxLength?: number;
  autoFocus?: boolean;
  /** Runs when focus leaves the field, as when a value is checked once it is written. */
  onBlur?: () => void;
  /** Keys pressed in the field, as Escape to cancel an edit in place. */
  onKeyDown?: (event: KeyboardEvent) => void;
} & (
  | { value: string; onChange: (value: string) => void; defaultValue?: never }
  | { value?: never; onChange?: never; defaultValue?: string }
);

type Line = { multiline?: false; ref?: HTMLInputElement | ((el: HTMLInputElement) => void); autoComplete?: string } & (
  | { /** date opens a month to pick from; the value is yyyy-mm-dd. */
      type?: "text" | "email" | "url" | "search" | "password" | "date" | "time";
      /** The keys a phone shows: numeric for whole numbers, decimal for amounts. The value stays text. */
      inputMode?: "numeric" | "decimal";
      min?: never; max?: never; step?: never }
  | { /** A number with steps; the value is still the text written. */
      type: "number"; min?: number; max?: number; step?: number | "any"; inputMode?: never }
);
type Lines = { multiline: true; type?: never; autoComplete?: never; inputMode?: never; min?: never; max?: never; step?: never; ref?: HTMLTextAreaElement | ((el: HTMLTextAreaElement) => void) };

/**
 * A label, a box to write in and a place for one error.
 * A `hint` under it says what to write; an error takes its place. `disabled` shows a value that cannot change here.
 * Give `value` and `onChange` to own what is written, or `defaultValue` to let the field keep it. `multiline` grows with the text.
 * A text field matches :focus-visible on a click too, so the field tells keyboard focus apart itself: only focus that did
 * not start with a press on the field draws the heavier rule.
 */
export function Field(props: Common & (Line | Lines)) {
  const id = createUniqueId();
  let isPressing = false;
  const [isKeyboardFocus, setIsKeyboardFocus] = createSignal(false);
  const error = fieldError(() => props.name, () => props.error);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const initial = untrack(() => props.defaultValue);
  const describedBy = () => (error() ? errorId : props.hint ? hintId : undefined);
  const onFocus = () => {
    setIsKeyboardFocus(!isPressing);
    isPressing = false;
  };
  const onBlur = () => {
    setIsKeyboardFocus(false);
    props.onBlur?.();
  };
  // What a text box and a box of lines share. A getter per value, so each stays live.
  const shared = {
    id,
    get name() { return props.name; },
    get placeholder() { return props.placeholder; },
    get required() { return props.required; },
    get disabled() { return props.disabled; },
    get value() { return props.value ?? initial; },
    onInput: (e: { currentTarget: { value: string } }) => props.onChange?.(e.currentTarget.value),
    get "aria-invalid"() { return error() ? true : undefined; },
    get "aria-describedby"() { return describedBy(); },
    onFocus,
    onBlur,
    onKeyDown: (e: KeyboardEvent) => props.onKeyDown?.(e),
    get maxLength() { return props.maxLength; },
    get autofocus() { return props.autoFocus; },
  };
  return (
    <div
      class="interspan-field"
      data-size={props.size ?? "large"}
      data-invalid={flag(!!error())}
      data-keyboard-focus={flag(isKeyboardFocus())}
      data-mono={flag(props.mono)}
      data-fill={flag(props.fill)}
      data-unit={props.unit?.side}
      onPointerDown={() => (isPressing = true)}
    >
      <label for={id} class={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <Switch
        fallback={
          <input
            {...shared}
            ref={props.ref as HTMLInputElement}
            type={props.type ?? "text"}
            autocomplete={props.autoComplete}
            inputMode={props.inputMode}
            min={props.min}
            max={props.max}
            step={props.step}
          />
        }
      >
        <Match when={props.type === "date"}>
          <DateInput
            id={id}
            name={props.name}
            value={props.value}
            defaultValue={props.defaultValue}
            onChange={props.onChange}
            placeholder={props.placeholder}
            required={props.required}
            disabled={props.disabled}
            describedBy={describedBy()}
            isInvalid={!!error()}
            onFocus={onFocus}
            onBlur={onBlur}
          />
        </Match>
        <Match when={props.multiline}>
          <textarea {...shared} ref={props.ref as HTMLTextAreaElement} rows={1} />
        </Match>
      </Switch>
      <Show when={props.unit && !props.multiline}>
        <span class="interspan-field-unit" aria-hidden="true">
          {props.unit?.text}
        </span>
      </Show>
      <Switch>
        <Match when={error()}>
          <p class="interspan-field-error" id={errorId} role="alert">
            {error()}
          </p>
        </Match>
        <Match when={props.hint}>
          <p class="interspan-field-hint" id={hintId}>
            {props.hint}
          </p>
        </Match>
      </Switch>
    </div>
  );
}
