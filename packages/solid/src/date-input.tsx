import { createEffect, createSignal, onCleanup, Show, untrack } from "solid-js";
import { Portal } from "solid-js/web";
import { Calendar, formatDay } from "./calendar";
import { flag } from "./flag";
import { onFormReset } from "./own-value";
import { spendPress } from "./press";
import { isTabOut } from "./tab-stops";
import { createPlacement, floatingHost } from "./float";
import { say } from "./words";

/**
 * The box of a date Field: it shows the day as people write it and opens a month to pick from, the system's own and the
 * same in every browser. The form gets the day as yyyy-mm-dd under the field's name.
 */
export function DateInput(props: {
  id: string;
  name: string;
  value: string | undefined;
  defaultValue: string | undefined;
  onChange: (value: string) => void;
  /** The form's check found the day missing: the box takes the focus the hidden input cannot. */
  onInvalid: (e: Event & { currentTarget: HTMLInputElement }, focusOn: HTMLElement | undefined) => void;
  placeholder: string | undefined;
  required: boolean | undefined;
  disabled: boolean | undefined;
  describedBy: string | undefined;
  isInvalid: boolean;
  onBlur: () => void;
  min: string | undefined;
  max: string | undefined;
  autoFocus: boolean | undefined;
  onKeyDown: (e: KeyboardEvent) => void;
  ref: ((el: HTMLButtonElement) => void) | undefined;
  /** The data attributes the Field was given. */
  passed: object;
}) {
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue) ?? "");
  const value = () => props.value ?? own();
  const [trigger, setTrigger] = createSignal<HTMLButtonElement>();
  onFormReset(trigger, () => props.value === undefined && setOwn(props.defaultValue ?? ""));
  const pick = (day: string) => {
    if (props.value === undefined) setOwn(day);
    props.onChange(day);
  };
  // A day the form needs can be changed, not taken away.
  const canClear = () => !props.required && !props.disabled && value() !== "";
  const [isOpen, setIsOpen] = createSignal(false);
  const [panel, setPanel] = createPlacement(isOpen, trigger, "bottom");
  const host = () => floatingHost(trigger(), isOpen());
  const close = (isReturningFocus: boolean) => {
    setIsOpen(false);
    if (isReturningFocus) trigger()?.focus({ preventScroll: true });
  };
  // A press anywhere else closes it.
  createEffect(() => {
    if (!isOpen()) return;
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if (trigger()?.contains(target) || panel()?.contains(target)) return;
      spendPress(e);
      setIsOpen(false);
    };
    addEventListener("pointerdown", onPress, true);
    onCleanup(() => removeEventListener("pointerdown", onPress, true));
  });

  return (
    <>
      <button
        {...props.passed}
        ref={(el) => {
          setTrigger(el);
          props.ref?.(el);
        }}
        id={props.id}
        type="button"
        class="interspan-field-date"
        data-empty={value() ? undefined : ""}
        // A combobox is read with the day it holds and can be said to be required; a plain button can be neither.
        role="combobox"
        aria-required={props.required || undefined}
        aria-controls={isOpen() ? `${props.id}-days` : undefined}
        aria-haspopup="dialog"
        aria-expanded={isOpen()}
        aria-invalid={props.isInvalid || undefined}
        aria-describedby={props.describedBy}
        disabled={props.disabled}
        autofocus={props.autoFocus}
        data-autofocus={flag(props.autoFocus)}
        onClick={() => setIsOpen(!isOpen())}
        onKeyDown={(e) => {
          props.onKeyDown(e);
          if (e.defaultPrevented) return;
          if ((e.key === "Backspace" || e.key === "Delete") && canClear()) {
            e.preventDefault();
            pick("");
          }
          if (e.key === "ArrowDown" && !isOpen()) {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        onBlur={() => props.onBlur()}
      >
        <span>{value() ? formatDay(value()) : (props.placeholder ?? say("Pick a day"))}</span>
      </button>
      <span hidden>
        {/* Text, not hidden: a browser checks no hidden input, so a required day would never be asked for. */}
        <input name={props.name} attr:value={value()} required={props.required && !props.disabled} onInvalid={(e) => props.onInvalid(e, trigger())} />
      </span>
      <Show when={host().container}>
        {(container) => (
          <Portal mount={container()}>
            <div
              ref={setPanel}
              id={`${props.id}-days`}
              popover="manual"
              role="dialog"
              aria-label={say("Pick a day")}
              class="interspan interspan-picker-panel interspan-date-panel"
              data-mode={host().mode}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  close(true);
                  return;
                }
                // The month is drawn at the end of the page but belongs after its box: Tab past its last stop goes on from
                // the box, and Shift Tab before its first goes back to it.
                if (!isTabOut(e, e.currentTarget)) return;
                if (e.shiftKey) e.preventDefault();
                close(true);
              }}
            >
              <Calendar
                from={value()}
                to={value()}
                min={props.min}
                max={props.max}
                autoFocus
                onPick={(day) => {
                  pick(day);
                  close(true);
                }}
              />
              <Show when={canClear()}>
                <button
                  type="button"
                  class="interspan-button interspan-date-clear"
                  data-size="small"
                  data-variant="secondary"
                  onClick={() => {
                    pick("");
                    close(true);
                  }}
                >
                  <span class="interspan-button-label">Clear</span>
                </button>
              </Show>
            </div>
          </Portal>
        )}
      </Show>
    </>
  );
}
