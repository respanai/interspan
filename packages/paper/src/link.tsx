import type { ReactNode } from "react";

export type LinkKind = "inline" | "alone" | "quiet";

/**
 * inline: inside a sentence, on a hairline underline.
 * alone: on its own line, the action of a section.
 * quiet: on its own line, gray, for navigation.
 * A link that leaves the site says so with an arrow.
 */
export function Link(props: { href: string; kind: LinkKind; children: ReactNode }) {
  const out = /^https?:\/\//.test(props.href);
  return (
    <a className="paper-link" data-kind={props.kind} href={props.href} rel={out ? "noreferrer" : undefined}>
      {props.children}
      {out && props.kind !== "inline" ? " ↗" : null}
    </a>
  );
}
