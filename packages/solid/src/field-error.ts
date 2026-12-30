import { createContext, useContext, type Accessor } from "solid-js";

/**
 * Thrown from a form dialog's `onSubmit` when the refusal is about a field: `throw new FieldError({ email: "Already a member" })`.
 * Each message shows under the field of that name, the dialog stays open, and focus goes to the first one.
 */
export class FieldError extends Error {
  readonly fields: Readonly<Record<string, string>>;
  constructor(fields: Record<string, string>) {
    super(Object.values(fields).join(" "));
    this.name = "FieldError";
    this.fields = fields;
  }
}

/** The messages a form dialog holds for its fields, by name. */
export const FieldErrors = createContext<Accessor<Readonly<Record<string, string>>>>(() => ({}));

/** Takes one field's message away, once what it holds has changed. */
export const ClearFieldError = createContext<(name: string) => void>(() => {});

/** Call it when a field changes by other means than typing in it, such as a day picked from a month. */
export function clearFieldError(name: () => string | undefined) {
  const clear = useContext(ClearFieldError);
  return () => clear(name() ?? "");
}

/** A field's own error wins; otherwise the one its form holds for its name. */
export function fieldError(name: () => string | undefined, own: () => string | undefined): Accessor<string | undefined> {
  const held = useContext(FieldErrors);
  return () => {
    const key = name();
    return own() ?? (key === undefined ? undefined : held()[key]);
  };
}
