import { type JSX, createEffect, createSignal, createUniqueId, For, onCleanup, onMount, Show, untrack } from "solid-js";
import { flag } from "./flag";
import { watchEmpty, writeEmpty } from "./select-empty";
import { validity } from "./validity";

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
        valueIcon?: JSX.Element }
    | { valueIcon?: never; value?: never; onChange?: never; defaultValue?: string }
  ),
) {
  const id = createUniqueId();
  let select!: HTMLSelectElement;
  let isPressing = false;
  const [isKeyboardFocus, setIsKeyboardFocus] = createSignal(false);
  const { error, onInvalid, clear } = validity(() => props.name, () => props.error);
  const errorId = `${id}-error`;
  const initial = untrack(() => props.defaultValue ?? (props.placeholder ? "" : undefined));
  // Set once the options are in, so the choice is one of them.
  createEffect(() => {
    void props.options;
    const value = props.value ?? untrack(() => initial);
    if (value !== undefined) select.value = value;
    if (props.value === undefined) writeEmpty(select);
  });
  onMount(() => {
    if (props.value === undefined) onCleanup(watchEmpty(select));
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
          ref={select}
          data-empty={flag((props.value ?? initial ?? untrack(() => props.options[0]?.value)) === "")}
          id={id}
          name={props.name}
          required={props.required}
          disabled={props.disabled}
          onChange={(e) => props.onChange?.(e.currentTarget.value)}
          onInput={clear}
          onInvalid={(e) => onInvalid(e)}
          aria-invalid={error() ? true : undefined}
          aria-describedby={error() ? errorId : undefined}
          onFocus={() => {
            setIsKeyboardFocus(!isPressing);
            isPressing = false;
          }}
          onBlur={() => setIsKeyboardFocus(false)}
        >
          <Show when={props.placeholder}>
            <option value="" disabled>
              {props.placeholder}
            </option>
          </Show>
          <For each={props.options}>{(option) => <option value={option.value}>{option.label}</option>}</For>
        </select>
      </span>
      <Show when={error()}>
        <p class="interspan-field-error" id={errorId} role="alert">
          {error()}
        </p>
      </Show>
    </div>
  );
}
