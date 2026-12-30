"use client";
import type { Ref } from "react";
import { flag, passThrough, type ControlPassThroughProps } from "./flag";
import { useOwnValue, type OwnValue } from "./own-value";
import { Textarea } from "./textarea";

/**
 * A place to write without a box: the page itself takes the words. It grows with the text, so the page scrolls, not the
 * field. title: one line for a title, newlines become spaces. lead: the line under a title. reading: a letter or a
 * comment. source: Markdown or code, in mono, at reading size.
 * `label` names it for a screen reader; the placeholder shows what goes there.
 * Give `value` and `onChange` to own what is written, or `defaultValue` to let it keep its own.
 */
export function Writing({ ref, ...props }: {
  /** title is one line, lead the line under it, reading a letter or a comment, source mono for Markdown or code. */
  size: "title" | "lead" | "reading" | "source";
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  placeholder?: string;
  /** The form can't be sent without it. */
  required?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
} & OwnValue<string> & ControlPassThroughProps) {
  const [value, setValue] = useOwnValue<string>(props, "");
  const isTitle = props.size === "title";
  return (
    <Textarea
      {...passThrough(props)}
      ref={ref}
      className="interspan-writing"
      data-size={props.size}
      data-disabled={flag(props.disabled)}
      rows={1}
      aria-label={props.label}
      placeholder={props.placeholder}
      required={props.required}
      disabled={props.disabled}
      spellCheck={props.size !== "source"}
      value={value}
      onChange={(e) => setValue(isTitle ? e.currentTarget.value.replace(/\n/g, " ") : e.currentTarget.value)}
    />
  );
}
