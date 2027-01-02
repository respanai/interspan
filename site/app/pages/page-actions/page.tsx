import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "What a page can do, on its title’s line.";

export const metadata = docMetadata("PageActions", LEAD, "/pages/page-actions/");

export default function Page() {
  return (
    <Doc path="/pages/page-actions/" name="PageActions" lead={LEAD} wide>
      <Section name="Beside a title">
        <Example name="pageactions/basic" />
        <Text size="body">
          It goes in a page Heading’s <Code>actions</Code>. On a phone the search, the filters and the buttons are icons on the title’s line, and the views stand under it.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="PageActions"
          rows={[
            ["views", "Which part of the page is open: label, value, options and onChange"],
            ["filters", "Choices that narrow the page, each the same four. The first option lets everything through"],
            ["search", "label, placeholder, value and onChange"],
            ["actions", "name and onSelect or href for each button, the most used last. On a phone the last stands as its icon, the others in the menu"],
            ["more", "What is used less: the items of a Menu"],
          ]}
        />
      </Section>
      <Source name="page-actions" />
    </Doc>
  );
}
