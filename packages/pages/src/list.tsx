import type { ReactNode } from "react";

/** bullet for things in no order, number for steps. */
export function List(props: { variant: "bullet" | "number"; items: ReactNode[] }) {
  const Tag = props.variant === "number" ? "ol" : "ul";
  return (
    <Tag className="interspan-list" data-variant={props.variant}>
      {props.items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Tag>
  );
}
