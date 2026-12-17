import { For } from "solid-js";

export type FigureItem = { value: string; name: string };

/** A few numbers that matter, side by side: each a figure over its name. Four to a row, two on a phone. */
export function Figures(props: { items: FigureItem[] }) {
  return (
    <dl class="interspan-figures">
      <For each={props.items}>
        {(item) => (
          <div>
            <dt>{item.name}</dt>
            <dd>{item.value}</dd>
          </div>
        )}
      </For>
    </dl>
  );
}
