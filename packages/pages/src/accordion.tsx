import type { ReactNode } from "react";

export type AccordionItem = { name: string; content: ReactNode };

/** Questions on hairlines; each opens on its own. Built on details, so it works without scripts and find-in-page opens it. */
export function Accordion(props: { items: AccordionItem[] }) {
  return (
    <div className="interspan-accordion">
      {props.items.map((item) => (
        <details key={item.name}>
          <summary>{item.name}</summary>
          <div className="interspan-accordion-body">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
