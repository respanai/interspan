import { For, Show, type JSX } from "solid-js";

export type FigureItem = {
  value: string;
  name: string;
  /** Among figures that are chosen, one that has nothing to draw: it is read, never pressed. */
  still?: boolean;
};

/** Leave all three out and the figures are read. Give them and they choose, by name, what is drawn under them. */
type FiguresChoice = { value?: undefined; onChange?: never; label?: never } | { value: string; onChange: (name: string) => void; /** What is chosen, read out: "Chart". */ label: string };

/**
 * A few numbers that matter, side by side: each a figure over its name. Four to a row, two on a phone.
 * value and onChange: the figures choose what the chart under them draws. Each is pressed, its name over its number, and
 * the chosen one stands on an ink line.
 */
export function Figures(props: {
  items: FigureItem[];
  /** New figures are on their way. The ones shown go faint and keep their place. */
  loading?: boolean;
} & FiguresChoice): JSX.Element {
  const words = (item: FigureItem) => (
    <>
      <span class="interspan-figure-name">{item.name}</span>
      <span class="interspan-figure-value">{item.value}</span>
    </>
  );
  return (
    <Show
      when={props.value !== undefined}
      fallback={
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
      }
    >
      <div class="interspan-figures" data-choice="" role="group" aria-label={props.label} aria-busy={props.loading || undefined}>
        <For each={props.items}>
          {(item) => (
            <Show when={!item.still} fallback={<div>{words(item)}</div>}>
              <button type="button" aria-pressed={item.name === props.value} onClick={() => props.onChange?.(item.name)}>
                {words(item)}
              </button>
            </Show>
          )}
        </For>
      </div>
    </Show>
  );
}
