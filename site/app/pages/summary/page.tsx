import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "What is known about one thing, in a card.";

export const metadata = docMetadata("Summary", LEAD, "/pages/summary/");

export default function Page() {
  return (
    <Doc path="/pages/summary/" name="Summary" lead={LEAD}>
      <Section name="In a hover card">
        <Example name="summary/basic" />
        <Text size="body">Give the parts it has. They always stand in one order.</Text>
      </Section>
      <Section name="On a page">
        <Example name="summary/page" />
        <Text size="body">
          While <Code>loading</Code>, the parts named are blank in their places. After an <Code>error</Code>, the name still links.
        </Text>
      </Section>
      <Section name="Loading on hover">
        <Example name="summary/loading" />
        <Text size="body">
          <Code>onArrive</Code> comes a moment before the card opens, so the read is often done by then.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="Summary"
          rows={[
            ["name, mark, href, code, state", "As a Name has them", "Only name is required"],
            ["line", "One line under the name: a plan, an owner"],
            ["figures", "One to three numbers"],
            ["trend", "One measure over time"],
            ["facts", "Names and values, as Properties has them"],
            ["list", "The first few of something"],
            ["links", "The pages about it"],
            ["loading", "Its parts are blank, each in its place"],
            ["error", "Why it could not be read, in a line"],
          ]}
        />
        <Shape
          name="Part"
          rows={[
            ["figures[]", "label, value, format, previous, goodWhen, note, tone, muted and help, as a Stat has them"],
            ["trend", "label, values, points, format and tone, as a Sparkline has them"],
            ["list", "label, items and format. An item is a Name with a value"],
            ["links[]", "label and href"],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Table
          columns={[{ name: "Do", nowrap: true }, { name: "Why" }]}
          rows={[
            ["Name every part while loading", "The card then opens at its size and nothing moves."],
            ["Keep what is needed on the page", "A phone has no hover, and a key can’t reach the card’s links."],
          ]}
        />
      </Section>
      <Source name="summary" />
    </Doc>
  );
}
