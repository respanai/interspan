import type { JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import type { FontName } from "./tokens";

/** Every font token but code, which Code and CodeBlock set. */
export type TextSize = Exclude<FontName, "code">;
/** primary is the default. secondary is descriptions and labels. tertiary is counts, times and meta. quaternary is for marks and placeholders, never for words that must be read. */
/** primary to quaternary step the ink down; error, warning and success color words by what they report. */
export type TextTone = "primary" | "secondary" | "tertiary" | "quaternary" | "error" | "warning" | "success";

/** Every piece of text on a page. The size carries its own weight, line height and letter spacing. `ref` reaches the element. */
export function Text(props: {
  /** body when left out. */
  size?: TextSize;
  /** The element it is. It looks the same. */
  as?: "p" | "h1" | "h2" | "h3" | "span" | "div";
  /** How loud the words are. primary when left out. */
  tone?: TextTone;
  id?: string;
  ref?: HTMLElement | ((el: HTMLElement) => void);
  children: JSX.Element;
}) {
  return (
    <Dynamic
      component={props.as ?? "p"}
      ref={props.ref}
      class="interspan-text"
      data-size={props.size ?? "body"}
      data-tone={props.tone ?? "primary"}
      id={props.id}
    >
      {props.children}
    </Dynamic>
  );
}
