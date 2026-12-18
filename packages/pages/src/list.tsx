import type { ReactNode } from "react";

/** bullet for things in no order, number for steps, ruled for things set apart by a hairline, plain for a compact list with no marks or rules. */
export type ListVariant = "bullet" | "number" | "ruled" | "plain";

/** A list. With two columns it reads across, row by row, and is one column on a phone. */
export function List(props: { variant: ListVariant; items: ReactNode[]; columns?: 1 | 2 }) {
  const Tag = props.variant === "number" ? "ol" : "ul";
  return (
    <Tag className="interspan-list" data-variant={props.variant} data-columns={props.columns ?? 1}>
      {props.items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Tag>
  );
}
