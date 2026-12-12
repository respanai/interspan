"use client";
import { useId, useRef, useState } from "react";
import { flag } from "./flag";

/**
 * A code sent by email or text, one box per character.
 * One real input sits under the boxes, so typing, pasting, deleting and the phone's own code suggestion all work as in
 * any field. `onComplete` runs once every box is filled.
 */
export function OneTimeCode(props: {
  label: string;
  name: string;
  /** How many digits. Six is what most services send. */
  length?: 4 | 6 | 8;
  /** What a code is made of. Letters are shown as capitals. */
  characters?: "digits" | "letters and digits";
  onComplete?: (code: string) => void;
  /** What is wrong, in a few words. It turns the boxes red and is read out. */
  error?: string;
}) {
  const length = props.length ?? 6;
  const hasLetters = props.characters === "letters and digits";
  const id = useId();
  const errorId = `${id}-error`;
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const change = (raw: string) => {
    const next = (hasLetters ? raw.toUpperCase().replace(/[^A-Z0-9]/g, "") : raw.replace(/\D/g, "")).slice(0, length);
    setCode(next);
    if (next.length === length && next !== code) props.onComplete?.(next);
  };

  // The box being written in: the next empty one, or the last when all are full.
  const at = Math.min(code.length, length - 1);

  return (
    <div className="interspan-one-time-code" data-invalid={flag(!!props.error)}>
      <label htmlFor={id}>{props.label}</label>
      <div className="interspan-one-time-code-boxes">
        <input
          ref={input}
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
          maxLength={length}
          spellCheck={false}
          aria-invalid={props.error ? true : undefined}
          aria-describedby={props.error ? errorId : undefined}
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
      {props.error ? (
        <p className="interspan-one-time-code-error" id={errorId} role="alert">
          {props.error}
        </p>
      ) : null}
    </div>
  );
}
