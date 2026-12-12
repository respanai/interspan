import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Figures" };

export default function Page() {
  return (
    <Doc path="/pages/figures/" name="Figures" lead="A few numbers that matter, each over its name. Four to a row, two on a phone.">
      <Section name="Figures">
        <Example name="figures/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[[<Code key="1" copy>items</Code>, "Each a value, with its unit, and a name.", "Required"]]}
        />
      </Section>
      <Source name="figures" />
    </Doc>
  );
}
