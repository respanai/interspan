import { Anchor } from "./link";
import { ChoiceRows, OpenRows, type ChoiceRowsProps, type OpenRowsProps } from "./rows-choice";

export type RowItem = {
  href: string;
  title: string;
  /** What comes first on the line: a date, a number. */
  lead?: string;
  /** What ends the line: a category, a place. */
  trail?: string;
};

/**
 * A list of things, one per line. Give `href`s and each line is a link to open: posts, roles, documents, on ruled lines.
 * Give `value` and `onChange` instead and the rows are chosen in place, as a list beside its detail: the chosen
 * row is filled, a second line can sit under each title, a `status` leads it, and a count or a badge ends it. Up, Down, Home and End move.
 * Give each item an `onOpen` instead, with a `label` for the list, and each row is a button that opens something in
 * place (a dialog, a panel) with the same second line, status, count and badge, and optional `current` marks the open item.
 */
export function Rows(props: {
  /** What it holds, in order. */
  items: RowItem[];
  label?: never;
} | ChoiceRowsProps | OpenRowsProps) {
  if ("value" in props) return <ChoiceRows {...props} />;
  if (props.label !== undefined) return <OpenRows {...props} />;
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
