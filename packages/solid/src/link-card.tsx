import { children, Show, type JSX } from "solid-js";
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
  logo?: JSX.Element;
  /** A line about it. */
  description?: string;
}) {
  const external = () => /^https?:\/\//.test(props.href);
  const logo = children(() => props.logo);
  return (
    <Anchor class="interspan-link-card" href={props.href} rel={external() ? "noreferrer" : undefined} target={external() ? "_blank" : undefined}>
      <Show when={logo()}>
        <span class="interspan-link-card-logo" aria-hidden="true">
          {logo()}
        </span>
      </Show>
      <span class="interspan-link-card-text">
        <span class="interspan-link-card-name">
          {props.name}
          <Show when={external()}>
            <span aria-hidden="true"> ↗</span>
          </Show>
        </span>
        <Show when={props.description}>
          <span class="interspan-link-card-description">{props.description}</span>
        </Show>
      </span>
    </Anchor>
  );
}
