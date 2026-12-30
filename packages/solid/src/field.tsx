import { children, createUniqueId, Match, Show, Switch, untrack, type JSX } from "solid-js";
import { DateInput } from "./date-input";
import { flag, passThrough, type DataProps, type FieldPassThroughProps } from "./flag";
import { hold, onFormReset } from "./own-value";
import { validity } from "./validity";

type Common = {
  /** Left out, the page decides: small in an app or screen Page, large elsewhere. large in a form; small beside small buttons, as in a filter row. Same heights as Button. */
  size?: "small" | "large";
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What a form sends it as. */
  name: string;
  placeholder?: string;
  /** The form can't be sent without it. */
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
  /** Takes focus as it appears, or as the Popover around it opens. */
  autoFocus?: boolean;
  /** Runs when focus leaves the field, as when a value is checked once it is written. */
  onBlur?: () => void;
  /** Keys pressed in the field, as Escape to cancel an edit in place. */
  onKeyDown?: (event: KeyboardEvent) => void;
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
    onChange?: never;
    /** What it starts with, when it keeps its own. */
    defaultValue?: string;
  }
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

/** A date's box is a button that opens a month: it takes data attributes, and nothing of a search. */
type NoSearch = { [Key in keyof FieldPassThroughProps as Key extends `data-${string}` ? never : Key]?: never };

type Typed = {
  /** More than one line. It grows with the text. */
  multiline?: false;
  ref?: HTMLInputElement | ((el: HTMLInputElement) => void);
  /** What the browser may fill in: email, one-time-code, off. */
  autoComplete?: string;
} & (
  | ({ type?: "text" | "email" | "url" | "search" | "password" | "time";
      /** The keys a phone shows: numeric for whole numbers, decimal for amounts. The value stays text. */
      inputMode?: "numeric" | "decimal";
      min?: never; max?: never; step?: never } & FieldPassThroughProps)
  | ({ /** A number with steps; the value is still the text written. */
      type: "number"; min?: number; /** The most it can be. */ max?: number; /** How far apart the values stand. */ step?: number | "any"; inputMode?: never } & FieldPassThroughProps)
);
type Day = {
  /** date opens a month to pick from; the value is yyyy-mm-dd. A day that is not `required` can be cleared, by Clear or by
   * Backspace on the box. */
  type: "date";
  /** The first and the last day that can be picked, as yyyy-mm-dd. */
  min?: string;
  /** The most it can be. */
  max?: string;
  ref?: HTMLButtonElement | ((el: HTMLButtonElement) => void);
  /** More than one line. It grows with the text. */
  multiline?: false; autoComplete?: never; inputMode?: never; step?: never;
} & DataProps & NoSearch;
type Lines = { /** More than one line. It grows with the text. */ multiline: true; type?: never; autoComplete?: never; inputMode?: never; min?: never; max?: never; step?: never; icon?: never;
  ref?: HTMLTextAreaElement | ((el: HTMLTextAreaElement) => void) } & FieldPassThroughProps;

/**
 * A label, a box to write in and a place for one error.
 * A `hint` under it says what to write; an error takes its place. `disabled` shows a value that cannot change here.
 * Give `value` and `onChange` to own what is written, or `defaultValue` to let the field keep it. `multiline` grows with the text.
 * `icon` sets a mark before the words, as a search's magnifier. A search that suggests as it is written passes role,
 * aria-* and enterKeyHint on to its input, typed (FieldPassThroughProps), and so does any data-* attribute.
 */
export function Field(props: Common & (Typed | Day | Lines)) {
  const id = createUniqueId();
  const icon = children(() => props.icon);
  const { error, onInvalid, clear } = validity(() => props.name, () => props.error);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const initial = untrack(() => props.defaultValue);
  const describedBy = () => (error() ? errorId : props.hint ? hintId : undefined);
  const onBlur = () => props.onBlur?.();
  // The browser puts back only what it wrote itself, and the first value was written here.
  let box: HTMLInputElement | HTMLTextAreaElement | undefined;
  const attach = (el: HTMLInputElement | HTMLTextAreaElement) => {
    box = el;
    if (typeof props.ref === "function") (props.ref as (el: HTMLInputElement | HTMLTextAreaElement) => void)(el);
  };
  onFormReset(() => box, () => {
    if (box) box.value = props.value ?? initial ?? "";
  });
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
    onInput: (e: { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => {
      clear();
      props.onChange?.(e.currentTarget.value);
      // The page may not take what was written: the box shows what the page holds.
      hold(e.currentTarget, props.value);
    },
    onInvalid: (e: Event & { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => onInvalid(e),
    get "aria-invalid"() { return error() ? true : undefined; },
    get "aria-describedby"() { return describedBy(); },
    onBlur,
    onKeyDown: (e: KeyboardEvent) => props.onKeyDown?.(e),
    get maxLength() { return props.maxLength; },
    get autofocus() { return props.autoFocus; },
    get "data-autofocus"() { return flag(props.autoFocus); },
  };
  return (
    <div
      class="interspan-field"
      data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}
      data-invalid={flag(!!error())}
      data-mono={flag(props.mono)}
      data-fill={flag(props.fill)}
      data-unit={props.unit?.side}
      data-icon={flag(!!icon())}
    >
      <label for={id} class={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <Switch
        fallback={
          <input
            {...passed()}
            {...shared}
            ref={attach}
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
            onChange={(day) => {
              clear();
              props.onChange?.(day);
            }}
            onInvalid={onInvalid}
            placeholder={props.placeholder}
            required={props.required}
            disabled={props.disabled}
            describedBy={describedBy()}
            isInvalid={!!error()}
            onBlur={onBlur}
            min={props.min as string | undefined}
            max={props.max as string | undefined}
            autoFocus={props.autoFocus}
            onKeyDown={(e) => props.onKeyDown?.(e)}
            ref={props.ref as ((el: HTMLButtonElement) => void) | undefined}
            passed={passThrough(props)}
          />
        </Match>
        <Match when={props.multiline}>
          <textarea {...passed()} {...shared} ref={attach} rows={1} />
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
