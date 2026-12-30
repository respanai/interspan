import { Code, Link, List, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "The first few of something, most first.";

export const metadata = docMetadata("TopLists", LEAD, "/pages/top-lists/");

export default function Page() {
  return (
    <Doc path="/pages/top-lists/" name="TopLists" lead={LEAD}>
      <Section name="Side by side">
        <Example name="toplists/basic" />
        <Text size="body">
          With <Code>href</Code> the whole line is the link, its value too.
        </Text>
      </Section>
      <Section name="Numbers">
        <Example name="toplists/numbers" />
      </Section>
      <Section name="Props">
        <Props
          of="TopLists"
          rows={[
            ["lists", "One list, or a few that belong together. An empty one is left out"],
            ["loading", "Each keeps its label, over three blank lines"],
          ]}
        />
        <Shape
          name="Part"
          rows={[
            ["lists[]", "label, items and format"],
            ["items[]", "A Name with a value: name, value, href, help, mark, code and state"],
          ]}
        />
      </Section>
      <Section name="Rules">
        <List
          variant="bullet"
          items={[
            "Lists stand side by side down to 144 px each, then under one another.",
            <>For many rows, or more than one number each, use a <Link variant="inline" href="/pages/table/">Table</Link>. For facts about one thing, <Link variant="inline" href="/pages/inspector/">Properties</Link>.</>,
          ]}
        />
      </Section>
      <Source name="top-lists" />
    </Doc>
  );
}
