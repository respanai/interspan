import type { ReactNode } from "react";
import { Stack, Text } from "interspan/pages";

/** A heading's address on its page: "Row actions" is #row-actions. */
export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** A part of a docs page under its own heading. The heading links to itself, so its address can be copied. */
export function Section(props: { name: string; children: ReactNode }) {
  return (
    <Stack gap={24} as="section">
      <Text as="h2" size="heading" id={slug(props.name)}>
        <a className="section-link" href={`#${slug(props.name)}`}>
          {props.name}
        </a>
      </Text>
      {props.children}
    </Stack>
  );
}

/** A part of a section under a name of its own, such as a second component's props. Its address ends in -part: a section can share its name. */
export function Part(props: { name: string; children: ReactNode }) {
  return (
    <Stack gap={16}>
      <Text as="h3" size="lead" id={`${slug(props.name)}-part`}>
        <a className="section-link" href={`#${slug(props.name)}-part`}>
          {props.name}
        </a>
      </Text>
      {props.children}
    </Stack>
  );
}
