"use client";
import { useCallback, useEffect, useState, type FormEvent, type KeyboardEvent, type Ref } from "react";
import { createPortal } from "react-dom";
import { Calendar, formatDay } from "./calendar";
import { flag } from "./flag";
import { giveRef, useFormReset } from "./own-value";
import { spendPress } from "./press";
import { isTabOut } from "./tab-stops";
import { floatingHost, usePlacement } from "./float";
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
  onInvalid: (e: FormEvent<HTMLInputElement>, focusOn: HTMLElement | null) => void;
  placeholder: string | undefined;
  required: boolean | undefined;
  disabled: boolean | undefined;
  describedBy: string | undefined;
  isInvalid: boolean;
  onBlur: () => void;
  min: string | undefined;
  max: string | undefined;
  autoFocus: boolean | undefined;
  onKeyDown: ((e: KeyboardEvent<HTMLButtonElement>) => void) | undefined;
  ref: Ref<HTMLButtonElement> | undefined;
  /** The data attributes the Field was given. */
  passed: object;
}) {
  const [own, setOwn] = useState(props.defaultValue ?? "");
  const value = props.value ?? own;
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  useFormReset(trigger, () => props.value === undefined && setOwn(props.defaultValue ?? ""));
  const pick = (day: string) => {
    if (props.value === undefined) setOwn(day);
    props.onChange(day);
  };
  // A day the form needs can be changed, not taken away.
  const canClear = !props.required && !props.disabled && value !== "";
  const [isOpen, setIsOpen] = useState(false);
  const { ref } = props;
  const attach = useCallback(
    (el: HTMLButtonElement | null) => {
      setTrigger(el);
      giveRef(ref, el);
    },
    [ref],
  );
  const panel = usePlacement(isOpen, trigger, "bottom");
  const { mode, container } = floatingHost(trigger, isOpen);
  const close = (isReturningFocus: boolean) => {
    setIsOpen(false);
    if (isReturningFocus) trigger?.focus({ preventScroll: true });
  };
  // A press anywhere else closes it.
  useEffect(() => {
    if (!isOpen) return;
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if (trigger?.contains(target) || panel.current?.contains(target)) return;
      spendPress(e);
      setIsOpen(false);
    };
    addEventListener("pointerdown", onPress, true);
    return () => removeEventListener("pointerdown", onPress, true);
  }, [isOpen, trigger, panel]);

  return (
    <>
      <button
        {...props.passed}
        ref={attach}
        id={props.id}
        type="button"
        className="interspan-field-date"
        data-empty={value ? undefined : ""}
        // A combobox is read with the day it holds and can be said to be required; a plain button can be neither.
        role="combobox"
        aria-required={props.required || undefined}
        aria-controls={isOpen ? `${props.id}-days` : undefined}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-invalid={props.isInvalid || undefined}
        aria-describedby={props.describedBy}
        disabled={props.disabled}
        autoFocus={props.autoFocus}
        data-autofocus={flag(props.autoFocus)}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          props.onKeyDown?.(e);
          if (e.defaultPrevented) return;
          if ((e.key === "Backspace" || e.key === "Delete") && canClear) {
            e.preventDefault();
            pick("");
          }
          if (e.key === "ArrowDown" && !isOpen) {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        onBlur={props.onBlur}
      >
        <span>{value ? formatDay(value) : (props.placeholder ?? say("Pick a day"))}</span>
      </button>
      <span hidden>
        {/* Text, not hidden: a browser checks no hidden input, so a required day would never be asked for. */}
        <input name={props.name} value={value} required={props.required && !props.disabled} onChange={() => {}} onInvalid={(e) => props.onInvalid(e, trigger)} />
      </span>
      {container
        ? createPortal(
            <div
              ref={panel}
              id={`${props.id}-days`}
              popover="manual"
              role="dialog"
              aria-label={say("Pick a day")}
              className="interspan interspan-picker-panel interspan-date-panel"
              data-mode={mode}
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
                from={value}
                to={value}
                min={props.min}
                max={props.max}
                autoFocus
                onPick={(day) => {
                  pick(day);
                  close(true);
                }}
              />
              {canClear ? (
                <button
                  type="button"
                  className="interspan-button interspan-date-clear"
                  data-size="small"
                  data-variant="secondary"
                  onClick={() => {
                    pick("");
                    close(true);
                  }}
                >
                  <span className="interspan-button-label">Clear</span>
                </button>
              ) : null}
            </div>,
            container,
          )
        : null}
    </>
  );
}
