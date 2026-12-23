"use client";

import { useRef, useState, type ReactNode } from "react";
import { flag } from "./flag";
import { keysOf } from "./keys";

export type AccordionItem = {
  /** Keeps the item apart from the others, so it stays open when its name changes, as one with a count does. Left out, its name. */
  id?: string;
  name: string;
  content: ReactNode;
  /** A figure, a badge or a button at the end of the line. It stands beside what opens the item, so a button there only does its own work. */
  end?: ReactNode;
  /** Keeps it as it is, open or closed. What stands at its end still works. */
  disabled?: boolean;
} & (
  | {
      /** Whether it is open, when the page owns it. */
      open: boolean;
      /** Runs when the reader opens or closes it. */
      onOpenChange: (open: boolean) => void;
      defaultOpen?: never;
    }
  | {
      open?: undefined;
      onOpenChange?: (open: boolean) => void;
      /** Whether it starts open, when it keeps its own state. */
      defaultOpen?: boolean;
    }
);

/** rows: questions on hairlines, as in a FAQ. compact: small lines with an arrow before the name, for what most readers
 * skip, such as more code samples or a full schema. */
export type AccordionVariant = "rows" | "compact";

/** Items that each open on their own. Built on details, so it works without scripts and find-in-page opens it. */
export function Accordion(props: {
  /** What it holds, in order. */
  items: AccordionItem[];
  /** How it looks. See the note over the component. */
  variant?: AccordionVariant;
}) {
  const keys = keysOf(props.items.map((item) => item.id ?? item.name));
  return (
    <div className="interspan-accordion" data-variant={props.variant ?? "rows"}>
      {props.items.map((item, i) => (
        <Item key={keys[i]} item={item} />
      ))}
    </div>
  );
}

function Item(props: { item: AccordionItem }) {
  const { item } = props;
  const hasEnd = item.end !== undefined && item.end !== null && item.end !== false;
  const [start] = useState(item.open ?? item.defaultOpen ?? false);
  // The browser says so when it opens, whoever opened it, so the last it was tells the reader's doing from the page's.
  const was = useRef(start);
  return (
    <div className="interspan-accordion-item" data-disabled={flag(item.disabled)} data-end={flag(hasEnd)}>
      <details
        open={item.open ?? start}
        onToggle={(e) => {
          const details = e.currentTarget;
          const wanted = item.open ?? (item.disabled ? was.current : undefined);
          if (details.open === (wanted ?? was.current)) return;
          const isOpen = details.open;
          // Opened by find-in-page: the page that owns it decides, and a disabled one stays.
          if (wanted === undefined) was.current = isOpen;
          else details.open = wanted;
          if (!item.disabled) item.onOpenChange?.(isOpen);
        }}
      >
        <summary
          aria-disabled={item.disabled || undefined}
          tabIndex={item.disabled ? -1 : undefined}
          onClick={(e) => {
            if (item.disabled) e.preventDefault();
            else if (item.open !== undefined) {
              e.preventDefault();
              item.onOpenChange(!item.open);
            }
          }}
        >
          {item.name}
        </summary>
        <div className="interspan-accordion-body">{item.content}</div>
      </details>
      {hasEnd ? <div className="interspan-accordion-end">{item.end}</div> : null}
    </div>
  );
}
