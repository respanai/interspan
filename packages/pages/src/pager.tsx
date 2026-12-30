import { say } from "./words";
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
    <nav className="interspan-pager" aria-label={say("Pages")}>
      {props.previous ? (
        <Anchor href={props.previous.href} rel="prev" data-direction="previous">
          <span className="interspan-pager-label">{say("Previous")}</span>
          <span className="interspan-pager-title">{props.previous.title}</span>
        </Anchor>
      ) : null}
      {props.next ? (
        <Anchor href={props.next.href} rel="next" data-direction="next">
          <span className="interspan-pager-label">{say("Next")}</span>
          <span className="interspan-pager-title">{props.next.title}</span>
        </Anchor>
      ) : null}
    </nav>
  );
}
