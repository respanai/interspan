import type { AriaAttributes } from "react";

/** A boolean as a data attribute: present when on, absent when off. `data-narrow={flag(narrow)}`. */
export const flag = (on: boolean | undefined) => (on ? "" : undefined);

/**
 * What a Button or Link passes on to its element as given: any `data-*` attribute, for analytics (data-source="lab_bar"),
 * and the aria attributes that name or describe it.
 */
export type PassThroughProps = { [key: `data-${string}`]: string } & Pick<
  AriaAttributes,
  "aria-label" | "aria-describedby" | "aria-controls" | "aria-expanded" | "aria-haspopup" | "aria-current"
>;

/** The data-* and aria-* props of a component's props, to spread onto its element before its own attributes. */
export const passThrough = (props: object) =>
  Object.fromEntries(Object.entries(props).filter(([key]) => key.startsWith("data-") || key.startsWith("aria-"))) as PassThroughProps;
