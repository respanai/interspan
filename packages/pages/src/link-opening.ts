// Server-safe: Button calls opening() while it renders on the server, and link.tsx is a client file.

/** How a link opens, for Link and a Button with an href. */
export type LinkOpening = {
  /** Saves the file instead of opening it: true keeps its own name, a string names it. Always a plain <a>. */
  download?: boolean | string;
  /** Whether the router loads the page ahead of a press. Left out, the router decides. */
  prefetch?: boolean;
  /** Opens in a new tab, for a page on this site that should not replace the one being read. Links off the site always do. */
  newTab?: boolean;
};

/** The <a> attributes for how a link opens. */
export function opening(props: LinkOpening & { href: string }) {
  const isOut = /^https?:\/\//.test(props.href);
  const isNewTab = isOut || props.newTab === true;
  return {
    download: props.download === true ? "" : props.download || undefined,
    prefetch: props.prefetch,
    target: isNewTab ? "_blank" : undefined,
    rel: isOut ? "noreferrer" : props.newTab ? "noopener" : undefined,
  };
}
