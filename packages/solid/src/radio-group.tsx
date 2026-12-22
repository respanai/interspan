import { createUniqueId, For, Show, untrack } from "solid-js";
import { flag } from "./flag";
import { validity } from "./validity";

export type RadioOption = { value: string; label: string };

/**
 * A label over a few choices, one of which is picked, and a place for one error. Each whole line is pressed.
 * Arrow keys move the choice, as browsers do. Give `value` and `onChange` to own it, or `defaultValue` to let the group keep it.
 */
export function RadioGroup(
  props: {
    label: string;
    name: string;
    options: RadioOption[];
    required?: boolean;
    /** Left out, the page decides: small in an app or screen Page, large elsewhere. large for a form; small for a row of small controls, a small button high with label-size words. */
    size?: "small" | "large";
    /** Shown but not pressable: the words go faint and the circles are dashed. */
    disabled?: boolean;
    /** What is wrong, in a few words. It turns the circles red and is read out. */
    error?: string;
  } & (
    | { value: string; onChange: (value: string) => void; defaultValue?: never }
    | { value?: never; onChange?: never; defaultValue?: string }
  ),
) {
  const id = createUniqueId();
  const { error, onInvalid, clear } = validity(() => props.name, () => props.error);
  const errorId = `${id}-error`;
  const initial = untrack(() => props.defaultValue);
  return (
    <fieldset
      class="interspan-choice"
      role="radiogroup"
      data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}
      disabled={props.disabled}
      data-invalid={flag(!!error())}
      aria-invalid={error() ? true : undefined}
      aria-describedby={error() ? errorId : undefined}
    >
      <legend>{props.label}</legend>
      <For each={props.options}>
        {(option) => (
          <label class="interspan-choice-option">
            <input
              type="radio"
              name={props.name}
              value={option.value}
              required={props.required}
              checked={(props.value ?? initial) === option.value}
              onInput={clear}
              onInvalid={(e) => onInvalid(e)}
              onChange={(e) => e.currentTarget.checked && props.onChange?.(option.value)}
            />
            <span>{option.label}</span>
          </label>
        )}
      </For>
      <Show when={error()}>
        <p class="interspan-field-error" id={errorId} role="alert">
          {error()}
        </p>
      </Show>
    </fieldset>
  );
}
