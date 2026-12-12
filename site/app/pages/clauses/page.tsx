import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Clauses" };

export default function Page() {
  return (
    <Doc path="/pages/clauses/" name="Clauses" lead="The numbered clauses of a legal page. The numbers hang in the gutter, and each heading is an anchor.">
      <Section name="Clauses">
        <Example name="clauses/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="0" copy>items</Code>, "title, paragraphs", "Required"],
          ]}
        />
      </Section>
      <Source name="clauses" />
    </Doc>
  );
}
