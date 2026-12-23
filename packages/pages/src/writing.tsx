"use client";
import type { Ref } from "react";
import { flag } from "./flag";
import { Textarea } from "./textarea";

/**
 * A place to write without a box: the page itself takes the words. It grows with the text, so the page scrolls, not the
 * field. title: one line for a title, newlines become spaces. lead: the line under a title. source: Markdown or code, in
 * mono, at reading size.
 * `label` names it for a screen reader; the placeholder shows what goes there.
 */
export function Writing({ ref, ...props }: {
  size: "title" | "lead" | "source";
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}) {
  const isTitle = props.size === "title";
  return (
    <Textarea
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
      value={props.value}
      onChange={(e) => props.onChange(isTitle ? e.currentTarget.value.replace(/\n/g, " ") : e.currentTarget.value)}
    />
  );
}
