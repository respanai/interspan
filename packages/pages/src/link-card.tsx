import type { ReactNode } from "react";
import { Anchor } from "./link";

/**
 * A link to one thing elsewhere, as a hairline box: an optional small logo, its name and an optional line about it. The
 * whole box is the link, through the app's router when there is one. A link that leaves the site says so with an arrow.
 * Cards side by side in a grid share one height and their names share a line.
 */
export function LinkCard(props: {
  href: string;
  /** What it leads to. */
  name: string;
  /** A small mark before the name. */
  logo?: ReactNode;
  /** A line about it. */
  description?: string;
}) {
  const external = /^https?:\/\//.test(props.href);
  return (
    <Anchor className="interspan-link-card" href={props.href} rel={external ? "noreferrer" : undefined} target={external ? "_blank" : undefined}>
      {props.logo ? (
        <span className="interspan-link-card-logo" aria-hidden="true">
          {props.logo}
        </span>
      ) : null}
      <span className="interspan-link-card-text">
        <span className="interspan-link-card-name">
          {props.name}
          {external ? <span aria-hidden="true"> ↗</span> : null}
        </span>
        {props.description ? <span className="interspan-link-card-description">{props.description}</span> : null}
      </span>
    </Anchor>
  );
}
