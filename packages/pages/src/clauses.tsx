import type { ReactNode } from "react";

export type ClauseItem = {
  /** The clause's heading. */
  title: string;
  /** Shown as given, hanging in the gutter: "1.", "5.1". Without one the heading has no number, as a preamble. */
  number?: string;
  /** The anchor. Default: the slug of the number and title, so "5.1 Prepaid gateway credits" is "5-1-prepaid-gateway-credits". */
  id?: string;
  /** One paragraph each. */
  paragraphs: ReactNode[];
};

/**
 * The clauses of a legal page, numbered as written. Every number hangs in the gutter, so the words keep one left edge.
 * `numbered` numbers each paragraph under its clause's number: 5.1, 5.2. Off by default, since legal text carries its own numbers.
 * `size` "lead" sets clause headings at lead size, for long documents where each clause reads as a section.
 */
export function Clauses(props: { items: ClauseItem[]; numbered?: boolean; size?: "body" | "lead" }) {
  return (
    <ol className="interspan-clauses" data-size={props.size ?? "body"}>
      {props.items.map((item) => {
        const id = item.id ?? slug(item.number ? `${item.number} ${item.title}` : item.title);
        const base = item.number?.replace(/\.$/, "");
        return (
          <li key={id}>
            <h3 id={id}>
              {item.number ? <span className="interspan-clauses-number">{item.number}</span> : null}
              <a href={`#${id}`}>{item.title}</a>
            </h3>
            {item.paragraphs.length ? (
              <ol>
                {item.paragraphs.map((paragraph, j) => (
                  <li key={j}>
                    {props.numbered ? <span className="interspan-clauses-number">{base ? `${base}.${j + 1}` : j + 1}</span> : null}
                    {paragraph}
                  </li>
                ))}
              </ol>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

/** "5.1 Prepaid gateway credits" becomes "5-1-prepaid-gateway-credits". */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
