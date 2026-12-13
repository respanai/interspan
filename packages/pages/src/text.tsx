import type { ReactNode, Ref } from "react";
import type { FontName } from "./tokens";

/** Every font token but code, which Code and CodeBlock set. */
export type TextSize = Exclude<FontName, "code">;
/** ink is the default. soft is secondary text. muted is counts, times and meta. faint is for marks and placeholders, never for words that must be read. */
export type TextTone = "ink" | "soft" | "muted" | "faint";

/** Every piece of text on a page. The size carries its own weight, line height and letter spacing. `ref` reaches the element (React 19). */
export function Text({ ref, ...props }: {
  /** body when left out. */
  size?: TextSize;
  as?: "p" | "h1" | "h2" | "h3" | "span" | "div";
  tone?: TextTone;
  id?: string;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}) {
  const Tag = props.as ?? "p";
  return (
    // Every tag Text can be is an HTMLElement, so one ref type serves them all.
    <Tag ref={ref as Ref<never>} className="interspan-text" data-size={props.size ?? "body"} data-tone={props.tone ?? "ink"} id={props.id}>
      {props.children}
    </Tag>
  );
}
