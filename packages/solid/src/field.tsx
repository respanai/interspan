import { children, createSignal, createUniqueId, Match, Show, Switch, untrack, type JSX } from "solid-js";
import { DateInput } from "./date-input";
import { flag, passThrough, type FieldPassThroughProps } from "./flag";
import { fieldError } from "./field-error";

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
  onKeyDown?: (event: KeyboardEvent) => void;
} & (
  | { value: string; onChange: (value: string) => void; defaultValue?: never }
  | { value?: never; onChange?: never; defaultValue?: string }
) &
  (
    | {
        /** A mark inside the box before the words, as a magnifier on a search: at the icon size of a button beside it, in
         *  the muted ink, and read by no one. It takes the place a unit before the value would, so it goes with a unit
         *  after only. */
        icon: JSX.Element;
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

type Line = { multiline?: false; ref?: HTMLInputElement | ((el: HTMLInputElement) => void); autoComplete?: string } & (
  | ({ type?: "text" | "email" | "url" | "search" | "password" | "time";
      /** The keys a phone shows: numeric for whole numbers, decimal for amounts. The value stays text. */
      inputMode?: "numeric" | "decimal";
      min?: never; max?: never; step?: never } & FieldPassThroughProps)
  | ({ /** A number with steps; the value is still the text written. */
      type: "number"; min?: number; max?: number; step?: number | "any"; inputMode?: never } & FieldPassThroughProps)
  | ({ /** date opens a month to pick from; the value is yyyy-mm-dd. */
      type: "date"; inputMode?: never; min?: never; max?: never; step?: never } & NoPassThrough)
);
type Lines = { multiline: true; type?: never; autoComplete?: never; inputMode?: never; min?: never; max?: never; step?: never; icon?: never;
  ref?: HTMLTextAreaElement | ((el: HTMLTextAreaElement) => void) } & FieldPassThroughProps;

/**
 * A label, a box to write in and a place for one error.
 * A `hint` under it says what to write; an error takes its place. `disabled` shows a value that cannot change here.
 * Give `value` and `onChange` to own what is written, or `defaultValue` to let the field keep it. `multiline` grows with the text.
 * `icon` sets a mark before the words, as a search's magnifier. A search that suggests as it is written passes role,
 * aria-* and enterKeyHint on to its input, typed (FieldPassThroughProps), and so does any data-* attribute.
 * A text field matches :focus-visible on a click too, so the field tells keyboard focus apart itself: only focus that did
 * not start with a press on the field draws the heavier rule.
 */
export function Field(props: Common & (Line | Lines)) {
  const id = createUniqueId();
  const icon = children(() => props.icon);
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
  // What was passed on, spread before the field's own attributes so they win. Read in the spread, it stays live.
  const passed = () => ({ ...passThrough(props), role: props.role, enterkeyhint: props.enterKeyHint });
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
      data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}
      data-invalid={flag(!!error())}
      data-keyboard-focus={flag(isKeyboardFocus())}
      data-mono={flag(props.mono)}
      data-fill={flag(props.fill)}
      data-unit={props.unit?.side}
      data-icon={flag(!!icon())}
      onPointerDown={() => (isPressing = true)}
    >
      <label for={id} class={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <Switch
        fallback={
          <input
            {...passed()}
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
          <textarea {...passed()} {...shared} ref={props.ref as HTMLTextAreaElement} rows={1} />
        </Match>
      </Switch>
      <Show when={icon()}>
        <span class="interspan-field-icon" aria-hidden="true">
          {icon()}
        </span>
      </Show>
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
