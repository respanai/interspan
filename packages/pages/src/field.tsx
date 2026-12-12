import { useId, type Ref } from "react";
import { flag } from "./flag";

type Common = {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  /** What is wrong, in a few words. It turns the line red and is read out. */
  error?: string;
} & (
  | { value: string; onChange: (value: string) => void; defaultValue?: never }
  | { value?: never; onChange?: never; defaultValue?: string }
);

type Line = { multiline?: false; type?: "text" | "email" | "url" | "search" | "password"; autoComplete?: string; ref?: Ref<HTMLInputElement> };
type Lines = { multiline: true; type?: never; autoComplete?: never; ref?: Ref<HTMLTextAreaElement> };

/**
 * A label, a line to write on and a place for one error.
 * Give `value` and `onChange` to own what is written, or `defaultValue` to let the field keep it. `multiline` grows with the text.
 */
export function Field(props: Common & (Line | Lines)) {
  const id = useId();
  const errorId = `${id}-error`;
  const shared = {
    id,
    name: props.name,
    placeholder: props.placeholder,
    required: props.required,
    value: props.value,
    defaultValue: props.defaultValue,
    onChange: props.onChange && ((e: { currentTarget: { value: string } }) => props.onChange?.(e.currentTarget.value)),
    "aria-invalid": props.error ? true : undefined,
    "aria-describedby": props.error ? errorId : undefined,
  };
  return (
    <div className="interspan-field" data-invalid={flag(!!props.error)}>
      <label htmlFor={id}>{props.label}</label>
      {props.multiline ? (
        <textarea {...shared} ref={props.ref} rows={1} />
      ) : (
        <input {...shared} ref={props.ref} type={props.type ?? "text"} autoComplete={props.autoComplete} />
      )}
      {props.error ? (
        <p className="interspan-field-error" id={errorId} role="alert">
          {props.error}
        </p>
      ) : null}
    </div>
  );
}
