import type { ReactNode } from "react";
import type { FontName } from "./tokens";

/** Every font token but code, which Code and CodeBlock set. */
export type TextSize = Exclude<FontName, "code">;
/** ink is the default. soft is secondary text. faint is for marks and placeholders, never for words that must be read. */
export type TextTone = "ink" | "soft" | "faint";

/** Every piece of text on a page. The size carries its own weight, line height and letter spacing. */
export function Text(props: {
  size: TextSize;
  as?: "p" | "h1" | "h2" | "h3" | "span" | "div";
  tone?: TextTone;
  id?: string;
  children: ReactNode;
}) {
  const Tag = props.as ?? "p";
  return (
    <Tag className="interspan-text" data-size={props.size} data-tone={props.tone ?? "ink"} id={props.id}>
      {props.children}
    </Tag>
  );
}
