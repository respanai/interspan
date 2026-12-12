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
    <ul className="paper-rows">
      {props.items.map((item) => (
        <li key={item.href}>
          <a href={item.href}>
            {item.lead ? <span className="paper-rows-lead">{item.lead}</span> : null}
            <span className="paper-rows-title">{item.title}</span>
            {item.trail ? <span className="paper-rows-trail">{item.trail}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
