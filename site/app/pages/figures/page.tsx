import { Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A row of key numbers, each with its label.";

export const metadata = docMetadata("Figures", LEAD, "/pages/figures/");

export default function Page() {
  return (
    <Doc path="/pages/figures/" name="Figures" lead={LEAD} wide>
      <Section name="Example">
        <Example name="figures/basic" />
      </Section>
      <Section name="Choose">
        <Text>Give them a value and the figures choose what the chart under them draws.</Text>
        <Example name="figures/choose" />
      </Section>
      <Section name="In a panel">
        <Example name="figures/small" />
      </Section>
      <Section name="Props">
        <Props
        of="Figures"
        rows={[
          ["items", "Each a value, with its unit, and a name. still: one with nothing to draw, so it is never pressed."],
          ["loading", "New figures are on their way: the ones shown go faint and keep their place."],
          ["size", "small: facts in a panel, two to a row, at the size of the text around them. An item with lead stands at title size"],
          ["value", "The name of the figure chosen. With onChange and label, each figure is a button."],
          ["onChange", "Runs with the name of the figure pressed."],
          ["label", "What the figures choose, read out: “Chart”."],
        ]}
      />
      </Section>
      <Source name="figures" />
    </Doc>
  );
}
