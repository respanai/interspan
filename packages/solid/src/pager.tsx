import { Show } from "solid-js";
import { say } from "./words";
import { safeHref } from "./link-opening";
import { Anchor } from "./link";

export type PagerLink = { href: string; title: string };

/** The page before and the page after, at the end of a page in a series. Next stands at the right edge, alone or not. */
export function Pager(props: {
  /** The page before. */
  previous: PagerLink;
  /** The page after. */
  next?: PagerLink;
} | {
  /** The page before. */
  previous?: PagerLink;
  /** The page after. */
  next: PagerLink;
}) {
  return (
    <nav class="interspan-pager" aria-label={say("Pages")}>
      <Show when={props.previous}>
        {(link) => (
          <Anchor href={link().href} rel="prev" data-direction="previous">
            <span class="interspan-pager-label">{say("Previous")}</span>
            <span class="interspan-pager-title">{link().title}</span>
          </Anchor>
        )}
      </Show>
      <Show when={props.next}>
        {(link) => (
          <Anchor href={link().href} rel="next" data-direction="next">
            <span class="interspan-pager-label">{say("Next")}</span>
            <span class="interspan-pager-title">{link().title}</span>
          </Anchor>
        )}
      </Show>
    </nav>
  );
}
