import { For } from "solid-js";

export type FigureItem = { value: string; name: string };

/** A few numbers that matter, side by side: each a figure over its name. Four to a row, two on a phone. */
export function Figures(props: {
  items: FigureItem[];
  /** New figures are on their way. The ones shown go faint and keep their place. */
  loading?: boolean;
}) {
  return (
    <dl class="interspan-figures" aria-busy={props.loading || undefined}>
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
