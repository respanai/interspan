// Server-safe: Button calls opening() while it renders on the server, and link.tsx is a client file.

/** How a link opens, for Link and a Button with an href. */
export type LinkOpening = {
  /** Saves the file instead of opening it: true keeps its own name, a string names it. Always a plain <a>. */
  download?: boolean | string;
  /** Whether the router loads the page ahead of a press. Left out, the router decides. */
  prefetch?: boolean;
  /** Where it opens. Left out, a link off the site opens a new tab and a page of this site opens in place. true opens a
   * page of this site in a new tab; false opens a link off the site in place, as a switch to another app of your own does. */
  newTab?: boolean;
};

/** The <a> attributes for how a link opens. */
export function opening(props: LinkOpening & { href: string }) {
  const isOut = /^https?:\/\//.test(props.href);
  const isNewTab = props.newTab ?? isOut;
  return {
    download: props.download === true ? "" : props.download || undefined,
    prefetch: props.prefetch,
    target: isNewTab ? "_blank" : undefined,
    rel: isOut ? "noreferrer" : isNewTab ? "noopener" : undefined,
  };
}

// A script written as an address, however it is spelled: React's own rule. React takes these out of every href; Solid, and a page's own location, do not.
const SCRIPT = /^[\u0000-\u001f ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
/** An address as a link may hold it: none when it would run a script, as one written by someone else can. */
export const safeHref = <Href extends string | undefined>(href: Href) => (href !== undefined && SCRIPT.test(href) ? undefined : href);
