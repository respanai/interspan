import { createMemo, createRenderEffect, Show, untrack, type JSX } from "solid-js";
import { flag } from "./flag";
import { Keyed, lasting } from "./keyed";

export type AccordionItem = {
  /** Keeps the item apart from the others, so it stays open when its name changes, as one with a count does. Left out, its name. */
  id?: string;
  name: string;
  /** As a function, `() => <Field />`, it is drawn once and kept when the list is given again with new data. */
  content: JSX.Element | (() => JSX.Element);
  /** A figure, a badge or a button at the end of the line. It stands beside what opens the item, so a button there only does its own work. */
  end?: JSX.Element | (() => JSX.Element);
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
  return (
    <div class="interspan-accordion" data-variant={props.variant ?? "rows"}>
      <Keyed each={props.items} by={(item) => item.id ?? item.name}>
        {(item) => <Item item={item()} />}
      </Keyed>
    </div>
  );
}

function Item(props: { item: AccordionItem }) {
  let details: HTMLDetailsElement | undefined;
  const start = untrack(() => props.item.open ?? props.item.defaultOpen ?? false);
  // The browser says so when it opens, whoever opened it, so the last it was tells the reader's doing from the page's.
  let was = start;
  const held = createMemo(() => props.item.open);
  createRenderEffect(() => {
    const open = held();
    if (details && open !== undefined) details.open = open;
  });
  const end = lasting(() => props.item.end);
  const hasEnd = () => end() !== undefined && end() !== null && end() !== false;
  return (
    <div class="interspan-accordion-item" data-disabled={flag(props.item.disabled)} data-end={flag(hasEnd())}>
      <details
        ref={details}
        open={start}
        onToggle={(e) => {
          const wanted = held() ?? (props.item.disabled ? was : undefined);
          const isOpen = e.currentTarget.open;
          if (isOpen === (wanted ?? was)) return;
          // Opened by find-in-page: the page that owns it decides, and a disabled one stays.
          if (wanted === undefined) was = isOpen;
          else e.currentTarget.open = wanted;
          if (!props.item.disabled) props.item.onOpenChange?.(isOpen);
        }}
      >
        <summary
          aria-disabled={props.item.disabled || undefined}
          tabIndex={props.item.disabled ? -1 : undefined}
          onClick={(e) => {
            if (props.item.disabled) e.preventDefault();
            else if (held() !== undefined) {
              e.preventDefault();
              props.item.onOpenChange?.(!held());
            }
          }}
        >
          {props.item.name}
        </summary>
        <div class="interspan-accordion-body">{lasting(() => props.item.content)()}</div>
      </details>
      <Show when={hasEnd()}>
        <div class="interspan-accordion-end">{end()}</div>
      </Show>
    </div>
  );
}
