export type PagerLink = { href: string; title: string };

/** The page before and the page after, at the end of a page in a series. Next stands at the right edge, alone or not. */
export function Pager(props: { previous: PagerLink; next?: PagerLink } | { previous?: PagerLink; next: PagerLink }) {
  return (
    <nav className="interspan-pager" aria-label="Pages">
      {props.previous ? (
        <a href={props.previous.href} rel="prev" data-direction="previous">
          <span className="interspan-pager-label">Previous</span>
          <span className="interspan-pager-title">{props.previous.title}</span>
        </a>
      ) : null}
      {props.next ? (
        <a href={props.next.href} rel="next" data-direction="next">
          <span className="interspan-pager-label">Next</span>
          <span className="interspan-pager-title">{props.next.title}</span>
        </a>
      ) : null}
    </nav>
  );
}
