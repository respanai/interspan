import { type JSX, createEffect, createSignal, createUniqueId, Show, untrack } from "solid-js";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { Keyed } from "./keyed";
import { onFormReset } from "./own-value";
import { validity } from "./validity";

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
    ref?: HTMLSelectElement | ((el: HTMLSelectElement) => void);
    /** The label is read out but not shown, where a column name or a heading already says what goes here. */
    hideLabel?: boolean;
    /** Fills what holds it, however wide, like a Field with `fill`. Without it a select stops at four columns of the grid (672). */
    fill?: boolean;
  } & (
    | { /** What it holds, when the page owns it. */ value: string; /** Runs with the new value. */ onChange: (value: string) => void; defaultValue?: never;
        /** In a compact toolbar, show a mark for the selected value. Native options retain their names. */
        valueIcon?: JSX.Element }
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
  const id = createUniqueId();
  let select!: HTMLSelectElement;
  let isPressing = false;
  const [isKeyboardFocus, setIsKeyboardFocus] = createSignal(false);
  const { error, onInvalid, clear } = validity(() => props.name, () => props.error);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const initial = untrack(() => props.defaultValue ?? (props.placeholder ? "" : undefined));
  const [own, setOwn] = createSignal(initial);
  // What is chosen: with none given and no placeholder, the first option, as the browser has it.
  const chosen = () => props.value ?? own() ?? props.options[0]?.value ?? "";
  const isUnlisted = () => (chosen() !== "" || !props.placeholder) && !props.options.some((option) => option.value === chosen());
  // Set once the options are in, so the choice is one of them.
  const show = () => (select.value = chosen());
  createEffect(() => {
    void props.options.map((option) => option.value);
    void isUnlisted();
    show();
  });
  onFormReset(() => select, () => {
    setOwn(initial);
    show();
  });
  return (
    <div
      class="interspan-field interspan-select"
      data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}
      data-invalid={flag(!!error())}
      data-fill={flag(props.fill)}
      data-keyboard-focus={flag(isKeyboardFocus())}
      onPointerDown={() => (isPressing = true)}
    >
      <label for={id} class={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <span class="interspan-select-control">
        {props.valueIcon && <span class="interspan-select-mark" aria-hidden="true">{props.valueIcon}</span>}
        <select
          title={props.valueIcon ? props.options.find(option => option.value === props.value)?.label : undefined}
          data-empty={flag(chosen() === "")}
          {...passThrough(props)}
          ref={(el) => {
            select = el;
            if (typeof props.ref === "function") props.ref(el);
          }}
          id={id}
          name={props.name}
          required={props.required}
          disabled={props.disabled}
          onChange={(e) => {
            const picked = e.currentTarget.value;
            if (props.value === undefined) setOwn(picked);
            props.onChange?.(picked);
            // The page may not take the change: the box shows what the page holds.
            show();
          }}
          onInput={clear}
          onInvalid={(e) => onInvalid(e)}
          aria-invalid={error() ? true : undefined}
          aria-describedby={describedBy(props, error() ? errorId : props.hint ? hintId : undefined)}
          onFocus={() => {
            setIsKeyboardFocus(!isPressing);
            isPressing = false;
          }}
          onBlur={() => {
            setIsKeyboardFocus(false);
            props.onBlur?.();
          }}
        >
          <Show when={props.placeholder}>
            <option value="" disabled>
              {props.placeholder}
            </option>
          </Show>
          <Show when={isUnlisted()}>
            <option value={chosen()} hidden>
              {chosen()}
            </option>
          </Show>
          <Keyed each={props.options} by={(option) => option.value}>
            {(option) => <option value={option().value}>{option().label}</option>}
          </Keyed>
        </select>
      </span>
      <Show when={error()}>
        <p class="interspan-field-error" id={errorId} role="alert">
          {error()}
        </p>
      </Show>
      <Show when={!error() && props.hint}>
        <p class="interspan-field-hint" id={hintId}>
          {props.hint}
        </p>
      </Show>
    </div>
  );
}
