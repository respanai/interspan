import { createUniqueId, For, Show, untrack } from "solid-js";
import { flag } from "./flag";
import { validity } from "./validity";

/** `description` says what the choice means, under its label. `disabled` keeps one choice shown but not pressable. */
export type RadioOption = { value: string; label: string; description?: string; disabled?: boolean };

/**
 * A label over a few choices, one of which is picked, and a place for one error. Each whole line is pressed.
 * When any option has a `description`, the options stand further apart, so each reads as one with its words.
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
  const wordsId = (option: RadioOption, part: "label" | "description") => `${id}-${option.value}-${part}`;
  const initial = untrack(() => props.defaultValue);
  return (
    <fieldset
      class="interspan-choice"
      role="radiogroup"
      data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}
      disabled={props.disabled}
      data-described={flag(props.options.some((option) => option.description))}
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
              disabled={option.disabled}
              aria-labelledby={option.description ? wordsId(option, "label") : undefined}
              aria-describedby={option.description ? wordsId(option, "description") : undefined}
              checked={(props.value ?? initial) === option.value}
              onInput={clear}
              onInvalid={(e) => onInvalid(e)}
              onChange={(e) => e.currentTarget.checked && props.onChange?.(option.value)}
            />
            <span id={wordsId(option, "label")}>{option.label}</span>
            <Show when={option.description}>
              <span class="interspan-choice-description" id={wordsId(option, "description")}>
                {option.description}
              </span>
            </Show>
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
