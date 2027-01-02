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
        <Example name="badge/mark" />
        <p>A <Code>mark</Code> draws how something stands. Where many stand in a column, as in Rows and a sidebar, <Code>StatusMark</Code> is the mark alone.</p>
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
            ["tone", "neutral, success, attention, warning, error, unread"],
            ["mono", "For codes and versions"],
            ["mark", "circle, circle-dotted, circle-loading, circle-half, circle-three-quarters, circle-check, circle-check-filled, circle-alert, circle-slash, circle-x, circle-arrows: how it stands, drawn before the words"],
            ["color", "A color from the data source for the mark, in place of the tone’s"],
          ]}
        />
        <Text size="body">
          <Code copy>Status</Code> is a state in a column or in running text.
        </Text>
        <Props
          of="Status"
          rows={[
            ["tone", "neutral, success, attention, warning, error"],
            ["children", "The state, in a word or two"],
          ]}
        />
        <Text size="body">
          <Code copy>StatusMark</Code> is a mark without its words.
        </Text>
        <Props
          of="StatusMark"
          rows={[
            ["mark", "circle, circle-dotted, circle-loading, circle-half, circle-three-quarters, circle-check, circle-check-filled, circle-alert, circle-slash, circle-x, circle-arrows"],
            ["tone", "neutral, success, attention, warning, error"],
            ["color", "A color from the data source, in place of the tone’s"],
            ["label", "The state, read out and shown when the pointer rests on it"],
          ]}
        />
        <Text size="body">
          <Code copy>StatusIcon</Code> is the icon alone, in the color of the text around it.
        </Text>
        <Props
          of="StatusIcon"
          rows={[
            ["name", "circle, circle-dotted, circle-loading, circle-half, circle-three-quarters, circle-check, circle-check-filled, circle-alert, circle-slash, circle-x, circle-arrows"],
            ["progress", "Fills a circle from the top, from 0 to 1"],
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
