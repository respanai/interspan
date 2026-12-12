import { Anchor } from "./link";

export type RowItem = {
  href: string;
  title: string;
  /** What comes first on the line: a date, a number. */
  lead?: string;
  /** What ends the line: a category, a place. */
  trail?: string;
};

/** A list of things to open, one per ruled line: posts, roles, documents. The whole line is the link. */
export function Rows(props: { items: RowItem[] }) {
  return (
    <ul className="interspan-rows">
      {props.items.map((item) => (
        <li key={item.href}>
          <Anchor href={item.href}>
            {item.lead ? <span className="interspan-rows-lead">{item.lead}</span> : null}
            <span className="interspan-rows-title">{item.title}</span>
            {item.trail ? <span className="interspan-rows-trail">{item.trail}</span> : null}
          </Anchor>
        </li>
      ))}
    </ul>
  );
}
