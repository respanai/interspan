import { For, type JSX } from "solid-js";

export type AccordionItem = { name: string; content: JSX.Element };

/** rows: questions on hairlines, as in a FAQ. compact: small lines with an arrow before the name, for what most readers
 * skip, such as more code samples or a full schema. */
export type AccordionVariant = "rows" | "compact";

/** Items that each open on their own. Built on details, so it works without scripts and find-in-page opens it. */
export function Accordion(props: { items: AccordionItem[]; variant?: AccordionVariant }) {
  return (
    <div class="interspan-accordion" data-variant={props.variant ?? "rows"}>
      <For each={props.items}>
        {(item) => (
          <details>
            <summary>{item.name}</summary>
            <div class="interspan-accordion-body">{item.content}</div>
          </details>
        )}
      </For>
    </div>
  );
}
