export type FigureItem = { value: string; name: string };

/** A few numbers that matter, side by side: each a figure over its name. Four to a row, two on a phone. */
export function Figures(props: { items: FigureItem[] }) {
  return (
    <dl className="interspan-figures">
      {props.items.map((item) => (
        <div key={item.name}>
          <dt>{item.name}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
