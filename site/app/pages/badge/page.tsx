import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A short tag beside a name, and the method before an endpoint.";

export const metadata = docMetadata("Badge", LEAD, "/pages/badge/");

export default function Page() {
  return (
    <Doc path="/pages/badge/" name="Badge" lead={LEAD}>
      <Section name="Badge">
        <Example name="badge/basic" />
        <p>Use <Code>unread</Code> with a short screen reader label such as Unread. A blue square marks new activity. Navigation and Rows also emphasize the title.</p>
      </Section>
      <Section name="Status">
        <Example name="badge/status" />
      </Section>
      <Section name="Method colors">
        <Table
          columns={[{ name: "Method", nowrap: true }, { name: "Color" }]}
          rows={[
            ["GET, HEAD, OPTIONS", "Plain: reading changes nothing."],
            ["POST", "Green: it adds."],
            ["PUT, PATCH", "Orange: it changes what is there."],
            ["DELETE", "Red: it destroys."],
          ]}
        />
      </Section>
      <Section name="Props">
        <Props
          of="Badge"
          rows={[
            ["tone", "neutral, success, warning, error, unread"],
            ["mono", "For codes and versions"],
          ]}
        />
        <Text size="body">
          <Code copy>Status</Code> is a state in a column or in running text.
        </Text>
        <Props
          of="Status"
          rows={[
            ["tone", "neutral, success, warning, error"],
            ["children", "The state, in a word or two"],
          ]}
        />
        <Text size="body">
          <Code copy>Method</Code> is an HTTP method in its own color.
        </Text>
        <Props
          of="Method"
          rows={[
            ["method", "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS"],
          ]}
        />
      </Section>
      <Source name="badge" />
    </Doc>
  );
}
