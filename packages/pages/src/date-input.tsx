"use client";
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Calendar, formatDay } from "./calendar";
import { floatingHost, usePlacement } from "./float";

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
}) {
  const [own, setOwn] = useState(props.defaultValue ?? "");
  const value = props.value ?? own;
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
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
      if (!trigger?.contains(target) && !panel.current?.contains(target)) setIsOpen(false);
    };
    addEventListener("pointerdown", onPress, true);
    return () => removeEventListener("pointerdown", onPress, true);
  }, [isOpen, trigger, panel]);

  return (
    <>
      <button
        ref={setTrigger}
        id={props.id}
        type="button"
        className="interspan-field-date"
        data-empty={value ? undefined : ""}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-invalid={props.isInvalid || undefined}
        aria-describedby={props.describedBy}
        disabled={props.disabled}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !isOpen) {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        onBlur={props.onBlur}
      >
        <span>{value ? formatDay(value) : (props.placeholder ?? "Pick a day")}</span>
      </button>
      <span hidden>
        {/* Text, not hidden: a browser checks no hidden input, so a required day would never be asked for. */}
        <input name={props.name} value={value} required={props.required && !props.disabled} onChange={() => {}} onInvalid={(e) => props.onInvalid(e, trigger)} />
      </span>
      {container
        ? createPortal(
            <div
              ref={panel}
              popover="manual"
              role="dialog"
              aria-label="Pick a day"
              className="interspan interspan-picker-panel interspan-date-panel"
              data-mode={mode}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  close(true);
                }
              }}
            >
              <Calendar
                from={value}
                to={value}
                autoFocus
                onPick={(day) => {
                  if (props.value === undefined) setOwn(day);
                  props.onChange(day);
                  close(true);
                }}
              />
            </div>,
            container,
          )
        : null}
    </>
  );
}
