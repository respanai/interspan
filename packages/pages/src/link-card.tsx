import type { ReactNode } from "react";

/**
 * A link to one thing elsewhere, as a hairline box: its small logo, its name and one line about it. The whole box is the link.
 * A link that leaves the site says so with an arrow.
 */
export function LinkCard(props: { href: string; logo: ReactNode; name: string; description: string }) {
  const external = /^https?:\/\//.test(props.href);
  return (
    <a
      className="interspan-link-card"
      href={props.href}
      rel={external ? "noreferrer" : undefined}
      target={external ? "_blank" : undefined}
    >
      <span className="interspan-link-card-logo" aria-hidden="true">
        {props.logo}
      </span>
      <span className="interspan-link-card-text">
        <span className="interspan-link-card-name">
          {props.name}
          {external ? " ↗" : null}
        </span>
        <span className="interspan-link-card-description">{props.description}</span>
      </span>
    </a>
  );
}
