import { createSignal, type Accessor } from "solid-js";
import { clearFieldError, fieldError } from "./field-error";

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/** What a browser found wrong, in the few words an error line takes. The rest (a length, a range, a step) the browser words itself. */
function wordsFor(control: Control): string {
  const { validity } = control;
  if (validity.valueMissing) return "Required";
  if (validity.typeMismatch && control.type === "email") return "Not an email address";
  if (validity.typeMismatch && control.type === "url") return "Not a web address";
  return control.validationMessage;
}

/** Whether a submit is behind this check. A form's own code can also ask quietly (checkValidity), which shows nothing. */
function isAsked(control: Control): boolean {
  try {
    return control.matches(":user-invalid");
  } catch {
    return true;
  }
}

/**
 * A field's error: its own, else the one its form holds for its name, else what the browser found wrong on submit, shown
 * in the field's own error line and not in the browser's bubble. Focus goes to the form's first wrong field. The
 * browser's message leaves as soon as the field changes. `focusOn` stands in for a control that takes no focus itself.
 */
export function validity(name: Accessor<string | undefined>, own: Accessor<string | undefined>) {
  const given = fieldError(name, own);
  const clearHeld = clearFieldError(name);
  const [found, setFound] = createSignal<string>();
  return {
    error: () => given() ?? found(),
    onInvalid: (e: Event & { currentTarget: Control }, focusOn?: HTMLElement) => {
      const control = e.currentTarget;
      if (!isAsked(control)) return;
      e.preventDefault();
      setFound(wordsFor(control));
      const first = Array.from(control.form?.elements ?? [control]).find((el) => "validity" in el && !(el as Control).validity.valid && el.localName !== "fieldset");
      if (first === control) (focusOn ?? control).focus();
    },
    /** Call it when the field changes. */
    clear: () => {
      setFound(undefined);
      clearHeld();
    },
  };
}
