import { Accordion, Code, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Accordion" };

export default function Page() {
  return (
    <Doc path="/paper/accordion/" name="Accordion" lead="Questions on hairlines. Each opens on its own.">
      <Section name="Accordion">
        <Example
          stack
          code={`<Accordion
  items={[
    { name: "What is Span-03?", content: <Text size="body">A real-time vision model with memory.</Text> },
    { name: "How do I get access?", content: <Text size="body">Join the waitlist.</Text> },
  ]}
/>`}
        >
          <Accordion
            items={[
              { name: "What is Span-03?", content: <Text size="body">A real-time vision model with memory.</Text> },
              { name: "How do I get access?", content: <Text size="body">Join the waitlist.</Text> },
            ]}
          />
        </Example>
        <Text size="body">It works without scripts, and find in page opens the answer it finds. Use it for questions people scan, never to hide what everyone needs.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[[<Code key="1" copy>items</Code>, "A name and its content for each.", "Required"]]}
        />
      </Section>
      <Source name="accordion" />
    </Doc>
  );
}
