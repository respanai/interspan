import type { JSX } from "solid-js";

/**
 * Text that arrives as plain HTML: a post body from MDX or a CMS, a legal document.
 * Prose gives headings, paragraphs, lists, links, quotes, code, tables and pictures the system's look and one rhythm.
 * Everywhere else, use the components.
 */
export function Prose(props: { children: JSX.Element }) {
  return <div class="interspan-prose">{props.children}</div>;
}
