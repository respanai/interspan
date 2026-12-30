import type { JSX } from "solid-js";

/** A boolean as a data attribute: present when on, absent when off. `data-narrow={flag(narrow)}`. */
export const flag = (on: boolean | undefined) => (on ? "" : undefined);

/**
 * What a Button or Link passes on to its element as given: any `data-*` attribute, for analytics (data-source="lab_bar"),
 * and the aria attributes that name or describe it, or say it is busy (aria-busy while its step runs, aria-live for
 * words that change in place).
 */
export type PassThroughProps = { [key: `data-${string}`]: string | undefined } & Pick<
  JSX.AriaAttributes,
  "aria-label" | "aria-describedby" | "aria-controls" | "aria-expanded" | "aria-haspopup" | "aria-current" | "aria-busy" | "aria-live"
>;

/** The data-* and aria-* props of a component's props, to spread onto its element before its own attributes. Read in a
 * tracking scope, it follows the props as they change. */
export const passThrough = (props: object) =>
  Object.fromEntries(
    Object.keys(props)
      .filter((key) => key.startsWith("data-") || key.startsWith("aria-"))
      .map((key) => [key, (props as Record<string, unknown>)[key]]),
  ) as PassThroughProps;

/** Any data-* attribute, as given: what a Callout passes on to its root, for analytics. */
export type DataProps = { [key: `data-${string}`]: string | undefined };

/**
 * What a Field passes on to its input or its lines as given: any data-* attribute, and what a search that suggests as it
 * is written needs to be read out as one (role combobox, with the list it controls and the option in focus). enterKeyHint
 * names the Enter key on a phone. Field's own aria-invalid and aria-describedby always win.
 */
export type FieldPassThroughProps = DataProps &
  Pick<JSX.AriaAttributes, "aria-expanded" | "aria-controls" | "aria-activedescendant" | "aria-autocomplete"> & {
    /** combobox where it suggests as it is written. */
    role?: "combobox";
    /** The word on a phone's Enter key. */
    enterKeyHint?: "search" | "go" | "done" | "next" | "send" | "enter" | "previous";
  };

/** What a control is described by: the words the page gave, then the control's own, such as its hint or its error. */
export const describedBy = (props: object, own?: string) => [(props as { "aria-describedby"?: string })["aria-describedby"], own].filter(Boolean).join(" ") || undefined;

/** What a control passes on as given: any data-* attribute, and what else describes it. */
export type ControlPassThroughProps = DataProps & { "aria-describedby"?: string };
