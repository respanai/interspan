import { Show } from "solid-js";
import { safeHref } from "./link-opening";

export type PagerLink = { href: string; title: string };

/** The page before and the page after, at the end of a page in a series. Next stands at the right edge, alone or not. */
export function Pager(props: { previous: PagerLink; next?: PagerLink } | { previous?: PagerLink; next: PagerLink }) {
  return (
    <nav class="interspan-pager" aria-label="Pages">
      <Show when={props.previous}>
        {(link) => (
          <a href={safeHref(link().href)} rel="prev" data-direction="previous">
            <span class="interspan-pager-label">Previous</span>
            <span class="interspan-pager-title">{link().title}</span>
          </a>
        )}
      </Show>
      <Show when={props.next}>
        {(link) => (
          <a href={safeHref(link().href)} rel="next" data-direction="next">
            <span class="interspan-pager-label">Next</span>
            <span class="interspan-pager-title">{link().title}</span>
          </a>
        )}
      </Show>
    </nav>
  );
}
