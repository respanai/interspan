import type { ReactNode } from "react";
import type { TypeName } from "./tokens";

/** Every type token but code, which Code and CodeBlock set. */
export type TextSize = Exclude<TypeName, "code">;
export type Tone = "ink" | "gray" | "mute";

/** Every piece of text on a page. The size carries its own weight, line height and letter spacing. */
export function Text(props: {
  size: TextSize;
  as?: "p" | "h1" | "h2" | "h3" | "span" | "div";
  tone?: Tone;
  id?: string;
  children: ReactNode;
}) {
  const Tag = props.as ?? "p";
  return (
    <Tag className="paper-text" data-size={props.size} data-tone={props.tone ?? "ink"} id={props.id}>
      {props.children}
    </Tag>
  );
}
