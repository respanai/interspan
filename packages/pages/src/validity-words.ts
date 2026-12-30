import { say, sayDate } from "./words";
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const DATED = new Set(["date", "datetime-local", "month", "week", "time"]);

/** A date's limit as the reader sees dates, any other as it is written. */
function limit(input: HTMLInputElement, value: string) {
  if (input.type !== "date") return value;
  const day = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(day.getTime()) ? value : sayDate(day, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** What to do about what a browser found wrong, in the few words an error line takes. A check of the app's own keeps its words. */
export function validityWords(control: Control): string {
  const { validity } = control;
  const input = control as HTMLInputElement;
  const isDated = DATED.has(control.type);
  if (validity.valueMissing) {
    if (control.type === "checkbox") return say("Tick this to go on");
    if (control.type === "file") return say("Choose a file");
    return control.localName === "select" || control.type === "radio" ? say("Choose one") : say("Required");
  }
  if (validity.typeMismatch && control.type === "email") return say("Enter an email address, like name@example.com");
  if (validity.typeMismatch && control.type === "url") return say("Enter a web address, like https://example.com");
  if (validity.badInput) return isDated ? say("Enter the whole date") : say("Enter a number");
  if (validity.tooShort) return say("Use {count} characters or more", { count: input.minLength });
  if (validity.tooLong) return say("Use {count} characters or fewer", { count: input.maxLength });
  if (validity.rangeUnderflow) return isDated ? say("Choose {date} or later", { date: limit(input, input.min) }) : say("Enter {min} or more", { min: input.min });
  if (validity.rangeOverflow) return isDated ? say("Choose {date} or earlier", { date: limit(input, input.max) }) : say("Enter {max} or less", { max: input.max });
  if (validity.stepMismatch) return !input.step || input.step === "1" ? say("Enter a whole number") : say("Enter a multiple of {step}", { step: input.step });
  // The pattern's own words are in the field's title, as in plain HTML.
  if (validity.patternMismatch) return control.title || say("Check the format");
  return control.validationMessage;
}
