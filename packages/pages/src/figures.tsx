import type { ReactNode } from "react";
import { keysOf } from "./keys";

export type FigureItem = {
  value: ReactNode;
  name: string;
  /** Among figures that are chosen, one that has nothing to draw: it is read, never pressed. */
  still?: boolean;
  /** In a panel, a number the rest explain: at title size. */
  lead?: boolean;
};

/** Leave all three out and the figures are read. Give them and they choose, by name, what is drawn under them. */
type FiguresChoice = {
  /** The key of the chosen one. */
  value?: undefined;
  onChange?: never;
  label?: never;
} | {
  /** The key of the chosen one. */
  value: string;
  /** Runs with the new value. */
  onChange: (name: string) => void;
  /** What is chosen, read out: "Chart". */
  label: string;
};

/**
 * A few numbers that matter, side by side: each a figure over its name. Four to a row, two on a phone.
 * value and onChange: the figures choose what the chart under them draws. Each is pressed, its name over its number, and
 * the chosen one stands on an ink line.
 */
export function Figures(props: {
  /** What it holds, in order. */
  items: FigureItem[];
  /** New figures are on their way. The ones shown go faint and keep their place. */
  loading?: boolean;
  /** small: facts in a panel, two to a row, each name over its value at the size of the text around them. */
  size?: "small";
} & FiguresChoice) {
  const keys = keysOf(props.items.map((item) => item.name));
  if (props.value !== undefined) {
    return (
      <div className="interspan-figures" data-choice="" role="group" aria-label={props.label} aria-busy={props.loading || undefined}>
        {props.items.map((item, i) => {
          const words = (
            <>
              <span className="interspan-figure-name">{item.name}</span>
              <span className="interspan-figure-value">{item.value}</span>
            </>
          );
          return item.still ? (
            <div key={keys[i]}>{words}</div>
          ) : (
            <button key={keys[i]} type="button" aria-pressed={item.name === props.value} onClick={() => props.onChange(item.name)}>
              {words}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <dl className="interspan-figures" data-size={props.size} aria-busy={props.loading || undefined}>
      {props.items.map((item, i) => (
        <div key={keys[i]} data-lead={item.lead ? "" : undefined}>
          <dt>{item.name}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
