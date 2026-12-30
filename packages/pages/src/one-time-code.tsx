"use client";
import { useId, useState, type CSSProperties } from "react";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { useFormReset } from "./own-value";
import { useFieldError } from "./field-error";

/**
 * A code sent by email or text, one box per character.
 * One real input sits under the boxes, so typing, pasting, deleting and the phone's own code suggestion all work as in
 * any field. `onComplete` runs once every box is filled. Spaces and dashes in a pasted code are dropped.
 * Leave `value` out and it keeps its own code; give `value` and `onChange` to hold it, for example to clear it after a wrong code.
 */
export function OneTimeCode(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What a form sends it as. */
  name: string;
  /** How many digits. Six is what most services send. */
  length?: 4 | 6 | 8;
  /** What a code is made of. Letters are shown as capitals. */
  characters?: "digits" | "letters and digits";
  /** The code so far, when the page holds it. */
  value?: string;
  /** Every change, with the code cleaned: digits only, or capitals and digits. */
  onChange?: (code: string) => void;
  /** Runs once every box is filled. */
  onComplete?: (code: string) => void;
  /** The form can't be sent without it. */
  required?: boolean;
  /** Shown, not written in: while a code is being checked. */
  disabled?: boolean;
  /** What is wrong, in a few words. It turns the boxes red and is read out. */
  error?: string;
} & ControlPassThroughProps) {
  const length = props.length ?? 6;
  const hasLetters = props.characters === "letters and digits";
  const id = useId();
  const error = useFieldError(props.name, props.error);
  const errorId = `${id}-error`;
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const clean = (raw: string) => (hasLetters ? raw.toUpperCase().replace(/[^A-Z0-9]/g, "") : raw.replace(/\D/g, "")).slice(0, length);
  const [ownCode, setOwnCode] = useState("");
  useFormReset(input, () => setOwnCode(""));
  const code = props.value === undefined ? ownCode : clean(props.value);
  const [isFocused, setIsFocused] = useState(false);

  const change = (raw: string) => {
    // No maxLength on the input: a pasted "123 456" arrives whole, and only then loses its space.
    const next = clean(raw);
    if (props.value === undefined) setOwnCode(next);
    if (next !== code) props.onChange?.(next);
    if (next.length === length && next !== code) props.onComplete?.(next);
  };

  // The box being written in: the next empty one, or the last when all are full.
  const at = Math.min(code.length, length - 1);

  return (
    <div className="interspan-one-time-code" data-invalid={flag(!!error)}>
      <label htmlFor={id}>{props.label}</label>
      <div className="interspan-one-time-code-boxes" style={{ "--interspan-code-length": length } as CSSProperties}>
        <input
          ref={setInput}
          {...passThrough(props)}
          id={id}
          name={props.name}
          value={code}
          onChange={(e) => change(e.currentTarget.value)}
          onFocus={(e) => {
            setIsFocused(true);
            // The caret always stands after the last digit, so a key goes where the eye expects.
            const end = e.currentTarget.value.length;
            e.currentTarget.setSelectionRange(end, end);
          }}
          onBlur={() => setIsFocused(false)}
          inputMode={hasLetters ? "text" : "numeric"}
          autoCapitalize={hasLetters ? "characters" : undefined}
          autoComplete="one-time-code"
          pattern={hasLetters ? "[A-Za-z0-9]*" : "[0-9]*"}
          spellCheck={false}
          required={props.required}
          disabled={props.disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(props, error ? errorId : undefined)}
        />
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className="interspan-one-time-code-box"
            aria-hidden="true"
            data-filled={flag(i < code.length)}
            data-current={flag(isFocused && i === at)}
          >
            {code[i] ?? ""}
          </span>
        ))}
      </div>
      {error ? (
        <p className="interspan-one-time-code-error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
