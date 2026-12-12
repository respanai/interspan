import { Accordion, Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Accordion" };

export default function Page() {
  return (
    <Doc path="/pages/accordion/" name="Accordion" lead="Questions on hairlines. Each opens on its own.">
      <Section name="Accordion">
        <Example name="accordion/basic" />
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
