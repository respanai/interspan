import { createSignal, createUniqueId, Index, Show } from "solid-js";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { onFormReset } from "./own-value";
import { fieldError } from "./field-error";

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
  const length = () => props.length ?? 6;
  const hasLetters = () => props.characters === "letters and digits";
  const id = createUniqueId();
  const error = fieldError(() => props.name, () => props.error);
  const errorId = `${id}-error`;
  const clean = (raw: string) => (hasLetters() ? raw.toUpperCase().replace(/[^A-Z0-9]/g, "") : raw.replace(/\D/g, "")).slice(0, length());
  const [ownCode, setOwnCode] = createSignal("");
  const code = () => (props.value === undefined ? ownCode() : clean(props.value));
  const [input, setInput] = createSignal<HTMLInputElement>();
  onFormReset(input, () => {
    if (props.value === undefined) setOwnCode("");
    const el = input();
    if (el) el.value = code();
  });
  const [isFocused, setIsFocused] = createSignal(false);

  const change = (input: HTMLInputElement) => {
    // No maxLength on the input: a pasted "123 456" arrives whole, and only then loses its space.
    const before = code();
    const next = clean(input.value);
    if (props.value === undefined) setOwnCode(next);
    // The input shows the cleaned code at once, whether or not the page takes the change.
    input.value = code();
    if (next !== before) props.onChange?.(next);
    if (next.length === length() && next !== before) props.onComplete?.(next);
  };

  // The box being written in: the next empty one, or the last when all are full.
  const at = () => Math.min(code().length, length() - 1);

  return (
    <div class="interspan-one-time-code" data-invalid={flag(!!error())}>
      <label for={id}>{props.label}</label>
      <div class="interspan-one-time-code-boxes" style={{ "--interspan-code-length": String(length()) }}>
        <input
          {...passThrough(props)}
          ref={setInput}
          id={id}
          name={props.name}
          value={code()}
          onInput={(e) => change(e.currentTarget)}
          onFocus={(e) => {
            setIsFocused(true);
            // The caret always stands after the last digit, so a key goes where the eye expects.
            const end = e.currentTarget.value.length;
            e.currentTarget.setSelectionRange(end, end);
          }}
          onBlur={() => setIsFocused(false)}
          inputMode={hasLetters() ? "text" : "numeric"}
          autocapitalize={hasLetters() ? "characters" : undefined}
          autocomplete="one-time-code"
          pattern={hasLetters() ? "[A-Za-z0-9]*" : "[0-9]*"}
          spellcheck={false}
          required={props.required}
          disabled={props.disabled}
          aria-invalid={error() ? true : undefined}
          aria-describedby={describedBy(props, error() ? errorId : undefined)}
        />
        <Index each={Array.from({ length: length() })}>
          {(_, i) => (
            <span
              class="interspan-one-time-code-box"
              aria-hidden="true"
              data-filled={flag(i < code().length)}
              data-current={flag(isFocused() && i === at())}
            >
              {code()[i] ?? ""}
            </span>
          )}
        </Index>
      </div>
      <Show when={error()}>
        <p class="interspan-one-time-code-error" id={errorId} role="alert">
          {error()}
        </p>
      </Show>
    </div>
  );
}
