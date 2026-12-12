import type { ReactNode } from "react";

export type LinkVariant = "inline" | "standalone" | "subtle";

/**
 * inline: inside a sentence, on a hairline underline.
 * standalone: on its own line, the action of a section.
 * subtle: on its own line, soft, for navigation.
 * A link that leaves the site says so with an arrow.
 */
export function Link(props: { href: string; variant: LinkVariant; children: ReactNode }) {
  const external = /^https?:\/\//.test(props.href);
  return (
    <a className="interspan-link" data-variant={props.variant} href={props.href} rel={external ? "noreferrer" : undefined} target={external ? "_blank" : undefined}>
      {props.children}
      {external && props.variant !== "inline" ? " ↗" : null}
    </a>
  );
}
