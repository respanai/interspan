import { type JSX } from "solid-js";
import { Keyed, lasting } from "./keyed";

export type AccordionItem = {
  name: string;
  /** As a function, `() => <Field />`, it is drawn once and kept when the list is given again with new data. */
  content: JSX.Element | (() => JSX.Element);
};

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
  return (
    <div class="interspan-accordion" data-variant={props.variant ?? "rows"}>
      <Keyed each={props.items} by={(item) => item.name}>
        {(item) => (
          <details>
            <summary>{item().name}</summary>
            <div class="interspan-accordion-body">{lasting(() => item().content)()}</div>
          </details>
        )}
      </Keyed>
    </div>
  );
}
