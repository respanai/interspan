import { Anchor } from "./link";

export type LinkRowItem = { name: string; href: string };

/**
 * A row of links to pages of one kind, with the one you are on marked: the categories of an index (All, Research, Engineering).
 * Each is a page of its own, so these are links and not Tabs. `label` names the row for a screen reader.
 */
export function LinkRow(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What it holds, in order. */
  items: LinkRowItem[];
  /** The address of the page that is open. */
  current: string;
}) {
  return (
    <nav className="interspan-link-row" aria-label={props.label}>
      <ul>
        {props.items.map((item) => (
          <li key={item.href}>
            <Anchor href={item.href} aria-current={item.href === props.current ? "page" : undefined}>
              {item.name}
            </Anchor>
          </li>
        ))}
      </ul>
    </nav>
  );
}
