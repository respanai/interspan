import { For, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";

/** bullet for things in no order, number for steps, ruled for things set apart by a hairline, plain for a compact list with no marks or rules. */
export type ListVariant = "bullet" | "number" | "ruled" | "plain";

/** A list. With two columns it reads across, row by row, and is one column on a phone. */
export function List(props: { variant: ListVariant; items: JSX.Element[]; columns?: 1 | 2 }) {
  return (
    <Dynamic component={props.variant === "number" ? "ol" : "ul"} class="interspan-list" data-variant={props.variant} data-columns={props.columns ?? 1}>
      <For each={props.items}>{(item) => <li>{item}</li>}</For>
    </Dynamic>
  );
}
