import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Clauses" };

export default function Page() {
  return (
    <Doc path="/pages/clauses/" name="Clauses" lead="Numbered sections for terms and policies.">
      <Section name="Clauses">
        <Example name="clauses/basic" />
      </Section>
      <Section name="Numbered paragraphs">
        <Example name="clauses/numbered" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>items</Code>, "title, paragraphs, number, id", "Required"],
            [<Code key="1" copy>items.number</Code>, "Shown as given: 1., 5.1. Without one, no number.", "None"],
            [<Code key="2" copy>items.id</Code>, "The anchor.", "Slug of number and title"],
            [<Code key="3" copy>numbered</Code>, "Numbers each paragraph under its clause: 5.1, 5.2.", "false"],
            [<Code key="4" copy>size</Code>, "\"lead\" sets clause headings at lead size, for long documents.", "\"body\""],
          ]}
        />
      </Section>
      <Source name="clauses" />
    </Doc>
  );
}
