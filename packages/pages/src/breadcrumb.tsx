"use client";
import { Anchor } from "./link";
import { say } from "./words";
/** A place on the way down: a page with `href`, or with `onSelect` a place inside this page, such as a folder. */
export type BreadcrumbItem = { name: string; href: string; onSelect?: never } | { name: string; onSelect: () => void; href?: never };

/** Where a page sits, from the top down to it. The last is this page: ink, and marked as current. */
export function Breadcrumb(props: {
  /** What it holds, in order. */
  items: BreadcrumbItem[];
}) {
  return (
    <nav className="interspan-breadcrumb" aria-label={say("Breadcrumb")}>
      <ol>
        {props.items.map((item, i) => {
          const current = i === props.items.length - 1 ? "page" : undefined;
          return (
            <li key={`${i}-${item.name}`}>
              {item.href !== undefined ? (
                <Anchor href={item.href} aria-current={current}>
                  {item.name}
                </Anchor>
              ) : (
                <button type="button" aria-current={current} onClick={item.onSelect}>
                  {item.name}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
