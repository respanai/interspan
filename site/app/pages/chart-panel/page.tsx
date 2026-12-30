import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A chart with its name, its figure and what can be done with it.";

export const metadata = docMetadata("ChartPanel", LEAD, "/pages/chart-panel/");

export default function Page() {
  return (
    <Doc path="/pages/chart-panel/" name="ChartPanel" lead={LEAD}>
      <Section name="Example">
        <Example name="chartpanel/basic" />
        <Text size="body">
          The menu shows under the pointer or in focus, and always on a touch screen. Expand opens the chart with the rows behind it, to sort and search. Give the rows once. Press a series’ name to hide it, and again to show it.
        </Text>
      </Section>
      <Section name="Zoom">
        <Example name="chartpanel/zoom" />
        <Text size="body">
          Give <Code>onResetZoom</Code> only while zoomed in, and the button shows.
        </Text>
      </Section>
      <Section name="Empty and failed">
        <Example name="chartpanel/states" />
        <Text size="body">Each stands at the chart’s height, so nothing moves when the rows arrive.</Text>
      </Section>
      <Section name="Props">
        <Props
          of="ChartPanel"
          rows={[
            ["name", "What the chart shows", "Required"],
            ["data", "The rows, for the chart, the table and the file. Left out while loading"],
            ["chart", "Which chart, and what it takes"],
            ["help", "What the name means, in a sentence"],
            ["value, previous, goodWhen, note", "One figure and how it moved, as a Stat has them"],
            ["mark", "A ProviderLogo or an icon before a figure that is a name"],
            ["format", "What the numbers are", "count"],
            ["controls", "What shapes the chart, at the end of the name’s line"],
            ["state", "Why there is no chart"],
            ["loading", "Other rows are on their way"],
            ["onResetZoom", "Given only while zoomed in"],
            ["elsewhere", "The same numbers in another tool: label and href"],
            ["id", "Makes it a place on the page, so its link can be copied"],
          ]}
        />
        <Shape
          name="Part"
          rows={[
            ["chart", "kind (line, area or bar), x, y, and the rest that chart takes"],
            ["state", "kind empty, with message and action, or kind error, with message and retry"],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Table
          columns={[{ name: "Do", nowrap: true }, { name: "Why" }]}
          rows={[
            ["Say what failed", "“PostHog did not answer” tells more than “Something went wrong”."],
            ["Keep times as ISO dates", "The table then sorts by time, and the file opens as dates."],
          ]}
        />
      </Section>
      <Source name="chart-panel" />
    </Doc>
  );
}
