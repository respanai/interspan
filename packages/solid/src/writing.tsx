import { flag } from "./flag";

/**
 * A place to write without a box: the page itself takes the words. It grows with the text, so the page scrolls, not the
 * field. title: one line for a title, newlines become spaces. lead: the line under a title. reading: a letter or a
 * comment. source: Markdown or code, in mono, at reading size.
 * `label` names it for a screen reader; the placeholder shows what goes there.
 */
export function Writing(props: {
  size: "title" | "lead" | "reading" | "source";
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  ref?: HTMLTextAreaElement | ((el: HTMLTextAreaElement) => void);
}) {
  return (
    <textarea
      ref={props.ref as HTMLTextAreaElement}
      class="interspan-writing"
      data-size={props.size}
      data-disabled={flag(props.disabled)}
      rows={1}
      aria-label={props.label}
      placeholder={props.placeholder}
      required={props.required}
      disabled={props.disabled}
      spellcheck={props.size !== "source"}
      value={props.value}
      onInput={(e) => props.onChange(props.size === "title" ? e.currentTarget.value.replace(/\n/g, " ") : e.currentTarget.value)}
    />
  );
}
