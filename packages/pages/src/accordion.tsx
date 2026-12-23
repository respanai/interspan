import type { ReactNode } from "react";
import { keysOf } from "./keys";

export type AccordionItem = { name: string; content: ReactNode };

/** rows: questions on hairlines, as in a FAQ. compact: small lines with an arrow before the name, for what most readers
 * skip, such as more code samples or a full schema. */
export type AccordionVariant = "rows" | "compact";

/** Items that each open on their own. Built on details, so it works without scripts and find-in-page opens it. */
export function Accordion(props: {
  /** What it holds, in order. */
  items: AccordionItem[];
  /** How it looks. See the note over the component. */
  variant?: AccordionVariant;
}) {
  const keys = keysOf(props.items.map((item) => item.name));
  return (
    <div className="interspan-accordion" data-variant={props.variant ?? "rows"}>
      {props.items.map((item, i) => (
        <details key={keys[i]}>
          <summary>{item.name}</summary>
          <div className="interspan-accordion-body">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
