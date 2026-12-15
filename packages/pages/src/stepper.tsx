"use client";
import { useId, useRef, useState } from "react";

/**
 * A whole number set by steps: − and + on either side of the number, which can also be typed. It reads as a control, not
 * a box to write in: the number sits on the same quiet track as Segmented, between its two buttons. A small control's
 * height, for a row of controls such as a price calculator. The label sits over it, as a Field's does.
 */
export function Stepper(props: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** 1 when left out. */
  step?: number;
  /** Words after the number, such as "streams". Read with it, shown beside it. */
  unit?: string;
  hideLabel?: boolean;
  disabled?: boolean;
}) {
  const id = useId();
  // A text box matches :focus-visible on a click too, so the stepper tells keyboard focus apart itself, as a Field does:
  // the track takes the one ring only when the number was reached from the keyboard.
  const isPressing = useRef(false);
  // Reaching the number selects all of it, so typing replaces it. The press that focused it must not then drop a caret.
  const isFreshFocus = useRef(false);
  const [isKeyboardFocus, setIsKeyboardFocus] = useState(false);
  const step = props.step ?? 1;
  const min = props.min ?? -Infinity;
  const max = props.max ?? Infinity;
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  // What is typed shows as typed until it is left, so a reader can clear the box and write a new number.
  const [draft, setDraft] = useState<string | null>(null);
  const commit = (text: string) => {
    const n = Number(text);
    if (text.trim() !== "" && Number.isFinite(n)) props.onChange(clamp(Math.round(n / step) * step));
    setDraft(null);
  };
  // Room for every figure the number can take, so it never widens as it grows: the max's, or four (to 9,999) with no max.
  const digits = Math.max(props.max === undefined ? 4 : 0, String(props.max ?? props.value).length);
  return (
    <div className="interspan-stepper" data-disabled={props.disabled ? "" : undefined}>
      <label htmlFor={id} className={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <div className="interspan-stepper-track" data-keyboard-focus={isKeyboardFocus ? "" : undefined}>
        <button
          type="button"
          aria-label={`Fewer ${props.unit ?? ""}`.trim()}
          data-step="down"
          disabled={props.disabled || props.value <= min}
          onClick={() => props.onChange(clamp(props.value - step))}
        />
        <input
          id={id}
          inputMode="numeric"
          value={draft ?? String(props.value)}
          disabled={props.disabled}
          style={{ ["--interspan-stepper-digits" as string]: Math.max(2, digits) }}
          aria-valuemin={props.min}
          aria-valuemax={props.max}
          role="spinbutton"
          aria-valuenow={props.value}
          aria-valuetext={props.unit ? `${props.value} ${props.unit}` : undefined}
          onChange={(e) => setDraft(e.target.value)}
          onPointerDown={() => (isPressing.current = true)}
          onFocus={(e) => {
            setIsKeyboardFocus(!isPressing.current);
            isFreshFocus.current = isPressing.current;
            isPressing.current = false;
            e.currentTarget.select();
          }}
          onMouseUp={(e) => {
            if (isFreshFocus.current) e.preventDefault();
            isFreshFocus.current = false;
          }}
          onBlur={(e) => {
            setIsKeyboardFocus(false);
            commit(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit(e.currentTarget.value);
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              props.onChange(clamp(props.value + (e.key === "ArrowUp" ? step : -step)));
              setDraft(null);
            }
          }}
        />
        {props.unit ? (
          <span className="interspan-stepper-unit" aria-hidden="true">
            {props.unit}
          </span>
        ) : null}
        <button
          type="button"
          aria-label={`More ${props.unit ?? ""}`.trim()}
          data-step="up"
          disabled={props.disabled || props.value >= max}
          onClick={() => props.onChange(clamp(props.value + step))}
        />
      </div>
    </div>
  );
}
