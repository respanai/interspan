import type { ReactNode, Ref } from "react";
import type { FontName } from "./tokens";

/** Every font token but code, which Code and CodeBlock set. */
export type TextSize = Exclude<FontName, "code">;
/** primary is the default. secondary is descriptions and labels. tertiary is counts, times and meta. quaternary is for marks and placeholders, never for words that must be read. */
/** primary to quaternary step the ink down; error, warning and success color words by what they report. */
export type TextTone = "primary" | "secondary" | "tertiary" | "quaternary" | "error" | "warning" | "success";

/** Every piece of text on a page. The size carries its own weight, line height and letter spacing. `ref` reaches the element (React 19). */
export function Text({ ref, ...props }: {
  /** body when left out. */
  size?: TextSize;
  /** The element it is. It looks the same. */
  as?: "p" | "h1" | "h2" | "h3" | "span" | "div";
  /** How loud the words are. primary when left out. */
  tone?: TextTone;
  id?: string;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}) {
  const Tag = props.as ?? "p";
  return (
    // Every tag Text can be is an HTMLElement, so one ref type serves them all.
    <Tag ref={ref as Ref<never>} className="interspan-text" data-size={props.size ?? "body"} data-tone={props.tone ?? "primary"} id={props.id}>
      {props.children}
    </Tag>
  );
}
