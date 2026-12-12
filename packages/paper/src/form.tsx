import { useId } from "react";

type Common = {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  /** What is wrong, in a few words. Giving it turns the line red. */
  error?: string;
  defaultValue?: string;
};

/** A label, a line to write on and a place for one error. `multiline` grows with what is written. */
export function Field(
  props: Common &
    ({ multiline?: false; type?: "text" | "email" | "url" | "search"; autoComplete?: string } | { multiline: true; type?: never; autoComplete?: never }),
) {
  const id = useId();
  const shared = {
    id,
    name: props.name,
    placeholder: props.placeholder,
    required: props.required,
    defaultValue: props.defaultValue,
    "aria-invalid": props.error ? true : undefined,
    "aria-describedby": props.error ? `${id}-error` : undefined,
  };
  return (
    <div className="paper-field" data-invalid={props.error ? "" : undefined}>
      <label htmlFor={id}>{props.label}</label>
      {props.multiline ? <textarea {...shared} rows={1} /> : <input {...shared} type={props.type ?? "text"} autoComplete={props.autoComplete} />}
      {props.error ? (
        <div className="paper-field-error" id={`${id}-error`} role="alert">
          {props.error}
        </div>
      ) : null}
    </div>
  );
}
