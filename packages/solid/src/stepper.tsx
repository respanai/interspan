import { say } from "./words";
import { createSignal, createUniqueId, onMount, Show, untrack } from "solid-js";
import { adviseRange } from "./advice";
import { passThrough, type ControlPassThroughProps } from "./flag";
import { ownValue, type OwnValue } from "./own-value";
import { steps } from "./stepper-value";

/**
 * A whole number set by steps: − and + on either side of the number, which can also be typed. It reads as a control, not
 * a box to write in: the number sits on the same quiet track as Segmented, between its two buttons. A small control's
 * height, for a row of controls such as a price calculator. The label sits over it, as a Field's does.
 * What is typed lands on the nearest step. Give `value` and `onChange` to own it, or `defaultValue` to let it keep its own.
 */
export function Stepper(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** The least it can be. Steps count from here. */
  min?: number;
  /** The most it can be. */
  max?: number;
  /** How much one press changes it: 1 when left out. */
  step?: number;
  /** Words after the number, such as "streams". Read with it, shown beside it. */
  unit?: string;
  /** The label is read out but not shown, where the words around it already say what is counted. */
  hideLabel?: boolean;
  /** Shown, not pressed: a number this person may not change. */
  disabled?: boolean;
} & OwnValue<number> & ControlPassThroughProps) {
  const id = createUniqueId();
  onMount(() => adviseRange(props));
  let isPressing = false;
  // Reaching the number selects all of it, so typing replaces it. The press that focused it must not then drop a caret.
  let isFreshFocus = false;
  const range = () => steps(props);
  const [value, setValue] = ownValue<number>(props, untrack(() => props.min ?? 0));
  // What is typed shows as typed until it is left, so a reader can clear the box and write a new number.
  const [draft, setDraft] = createSignal<string | null>(null);
  const commit = () => {
    const text = draft();
    if (text === null) return;
    const typed = range().typed(text);
    setDraft(null);
    if (typed !== null && typed !== value()) setValue(typed);
  };
  const go = (way: 1 | -1) => {
    setDraft(null);
    setValue(range().next(value(), way));
  };
  // Room for every figure the number can take, so it never widens as it grows: the max's, or four (to 9,999) with no max.
  const digits = () => Math.max(props.max === undefined ? 4 : 0, String(props.max ?? value()).length);
  return (
    <div class="interspan-stepper" data-disabled={props.disabled ? "" : undefined}>
      <label for={id} class={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <div class="interspan-stepper-track">
        <button
          type="button"
          aria-label={props.unit ? say("Fewer {unit}", { unit: props.unit }) : say("Decrease {label}", { label: props.label })}
          data-step="down"
          disabled={props.disabled}
          // At an end it keeps focus, so the other button is one Tab away.
          aria-disabled={value() <= range().min || undefined}
          onClick={() => value() > range().min && go(-1)}
        />
        <input
          {...passThrough(props)}
          id={id}
          inputMode={props.step && props.step % 1 ? "decimal" : "numeric"}
          value={draft() ?? String(value())}
          disabled={props.disabled}
          style={{ "--interspan-stepper-digits": Math.max(2, digits()) }}
          aria-valuemin={props.min}
          aria-valuemax={props.max}
          role="spinbutton"
          aria-valuenow={value()}
          aria-valuetext={props.unit ? `${value()} ${props.unit}` : undefined}
          onInput={(e) => setDraft(e.currentTarget.value)}
          onPointerDown={() => (isPressing = true)}
          onFocus={(e) => {
            isFreshFocus = isPressing;
            isPressing = false;
            e.currentTarget.select();
          }}
          onMouseUp={(e) => {
            if (isFreshFocus) e.preventDefault();
            isFreshFocus = false;
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              go(e.key === "ArrowUp" ? 1 : -1);
            }
          }}
        />
        <Show when={props.unit}>
          <span class="interspan-stepper-unit" aria-hidden="true">
            {props.unit}
          </span>
        </Show>
        <button
          type="button"
          aria-label={props.unit ? say("More {unit}", { unit: props.unit }) : say("Increase {label}", { label: props.label })}
          data-step="up"
          disabled={props.disabled}
          aria-disabled={value() >= range().max || undefined}
          onClick={() => value() < range().max && go(1)}
        />
      </div>
    </div>
  );
}
