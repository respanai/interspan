import type { ReactNode } from "react";

/**
 * Text that arrives as plain HTML: a post body from MDX or a CMS, a legal document.
 * Prose gives headings, paragraphs, lists, links, quotes, code, tables and pictures the system's look and one rhythm.
 * Everywhere else, use the components.
 */
export function Prose(props: { children: ReactNode }) {
  return <div className="interspan-prose">{props.children}</div>;
}
