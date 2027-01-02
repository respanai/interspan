import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Six strengths as one shape, against what is typical.";

export const metadata = docMetadata("RadarChart", LEAD, "/pages/radar-chart/");

export default function Page() {
  return (
    <Doc path="/pages/radar-chart/" name="RadarChart" lead={LEAD}>
      <Section name="Six on one scale">
        <Example name="radarchart/basic" />
        <Text size="body">
          Put every value on one scale from 0 to 100, with 50 for what is typical and more always better. To compare amounts, use a BarChart.
        </Text>
      </Section>
      <Section name="One to open">
        <Example name="radarchart/choose" />
        <Text size="body">
          Give <Code>null</Code> for what is not measured, never 0. The shape stays open there.
        </Text>
      </Section>
      <Section name="Against someone">
        <Example name="radarchart/against" />
        <Text size="body">
          Put a <Code>Versus</Code> from Meter beside it for the other one’s numbers.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="RadarChart"
          rows={[
            ["data", "Six parts, from the top clockwise: name, and value from 0 to 100. null: not measured. Left out while loading"],
            ["label", "What it shows, for screen readers"],
            ["names", "own: whose shape it is. middle: what the dashed hexagon at 50 stands for"],
            ["against", "Someone else’s six, in the same order: their shape in place of the dashed hexagon. names.middle is then whose it is"],
            ["value", "The name of the part chosen"],
            ["onChange", "Given, each name is a button. Called with its name"],
          ]}
        />
      </Section>
      <Source name="radar-chart" />
    </Doc>
  );
}
