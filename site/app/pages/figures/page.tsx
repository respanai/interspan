import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A row of key numbers, each with its label.";

export const metadata = docMetadata("Figures", LEAD, "/pages/figures/");

export default function Page() {
  return (
    <Doc path="/pages/figures/" name="Figures" lead={LEAD}>
      <Section name="Example">
        <Example name="figures/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="1" copy>items</Code>, "Each a value, with its unit, and a name.", "Required"],
            [<Code key="2" copy>loading</Code>, "New figures are on their way: the ones shown go faint and keep their place.", "false"],
          ]}
        />
      </Section>
      <Source name="figures" />
    </Doc>
  );
}
