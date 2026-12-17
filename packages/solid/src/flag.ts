import type { JSX } from "solid-js";

/** A boolean as a data attribute: present when on, absent when off. `data-narrow={flag(narrow)}`. */
export const flag = (on: boolean | undefined) => (on ? "" : undefined);

/**
 * What a Button or Link passes on to its element as given: any `data-*` attribute, for analytics (data-source="lab_bar"),
 * and the aria attributes that name or describe it.
 */
export type PassThroughProps = { [key: `data-${string}`]: string | undefined } & Pick<
  JSX.AriaAttributes,
  "aria-label" | "aria-describedby" | "aria-controls" | "aria-expanded" | "aria-haspopup" | "aria-current"
>;

/** The data-* and aria-* props of a component's props, to spread onto its element before its own attributes. Read in a
 * tracking scope, it follows the props as they change. */
export const passThrough = (props: object) =>
  Object.fromEntries(
    Object.keys(props)
      .filter((key) => key.startsWith("data-") || key.startsWith("aria-"))
      .map((key) => [key, (props as Record<string, unknown>)[key]]),
  ) as PassThroughProps;
