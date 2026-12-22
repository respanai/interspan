import { Show, type JSX } from "solid-js";
import { flag } from "./flag";
import { Anchor } from "./link";

/**
 * Something earned: a filled square with its icon. Beside its name with what it is for, on a profile or a board, or the
 * mark alone in a line of words, after someone's name. Not earned yet, the square is a line and waits to be filled.
 */
export function Award(props: {
  /** What it is called, or who holds it. Read out where it is not shown. */
  name: string;
  /** An svg on a 16 grid, drawn in currentColor. */
  icon: JSX.Element;
  /** small in a line of words, large beside its name. */
  size?: "small" | "large";
  showName?: boolean;
  /** What it is for, under the name. */
  description?: string;
  /** How many times it was earned. 0 is not yet. Shown after the name. */
  count?: number;
  /** Where the name leads: the person who holds it. */
  href?: string;
}) {
  const name = () => <span class="interspan-award-name">{props.name}</span>;
  return (
    <span
      class="interspan-award"
      data-size={props.size ?? "small"}
      data-unearned={flag(props.count === 0)}
      role={props.showName ? undefined : "img"}
      aria-label={props.showName ? undefined : props.name}
    >
      <span class="interspan-award-mark" aria-hidden="true">
        {props.icon}
      </span>
      <Show when={props.showName}>
        <span class="interspan-award-text">
          <span class="interspan-award-title">
            <Show when={props.href} fallback={name()}>
              {(href) => <Anchor href={href()}>{name()}</Anchor>}
            </Show>
            <Show when={props.count}>
              <span class="interspan-award-count">×{props.count}</span>
            </Show>
          </span>
          <Show when={props.description}>
            <span class="interspan-award-description">{props.description}</span>
          </Show>
        </span>
      </Show>
    </span>
  );
}
