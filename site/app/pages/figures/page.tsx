import { Code, Table, Text } from "interspan/pages";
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
      <Section name="Choose">
        <Text>Give them a value and the figures choose what the chart under them draws.</Text>
        <Example name="figures/choose" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="1" copy>items</Code>, "Each a value, with its unit, and a name. still: one with nothing to draw, so it is never pressed.", "Required"],
            [<Code key="2" copy>loading</Code>, "New figures are on their way: the ones shown go faint and keep their place.", "false"],
            [<Code key="3" copy>value</Code>, "The name of the figure chosen. With onChange and label, each figure is a button.", "None"],
            [<Code key="4" copy>onChange</Code>, "Runs with the name of the figure pressed.", "None"],
            [<Code key="5" copy>label</Code>, "What the figures choose, read out: “Chart”.", "None"],
          ]}
        />
      </Section>
      <Source name="figures" />
    </Doc>
  );
}
