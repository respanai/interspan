import type { ReactNode } from "react";

export type ClauseItem = {
  /** The clause's heading. Made into a slug, it is also its anchor. */
  title: string;
  /** One paragraph each, numbered under the clause: 1.1, 1.2. */
  paragraphs: ReactNode[];
};

/** The numbered clauses of a legal page. Every number hangs in the gutter, so the words keep one left edge. */
export function Clauses(props: { items: ClauseItem[] }) {
  return (
    <ol className="interspan-clauses">
      {props.items.map((item, i) => (
        <li key={item.title}>
          <h3 id={slug(item.title)}>
            <span className="interspan-clauses-number">{i + 1}</span>
            <a href={`#${slug(item.title)}`}>{item.title}</a>
          </h3>
          <ol>
            {item.paragraphs.map((paragraph, j) => (
              <li key={j}>
                <span className="interspan-clauses-number">{`${i + 1}.${j + 1}`}</span>
                {paragraph}
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}

/** "Your account" becomes "your-account". */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
