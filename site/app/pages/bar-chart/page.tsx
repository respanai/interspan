import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A bar for each row. Series stack.";

export const metadata = docMetadata("BarChart", LEAD, "/pages/bar-chart/");

export default function Page() {
  return (
    <Doc path="/pages/bar-chart/" name="BarChart" lead={LEAD}>
      <Section name="One series">
        <Example name="barchart/basic" />
      </Section>
      <Section name="Stacked">
        <Example name="barchart/stacked" />
      </Section>
      <Section name="Lying down">
        <Example name="barchart/horizontal" />
      </Section>
      <Section name="Under zero">
        <Example name="barchart/negative" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>data</Code>, "Rows, in order along x. Left out while loading", "Required"],
            [<Code key="b" copy>x</Code>, "A key: dates, ISO date strings, numbers or names", "Required"],
            [<Code key="c" copy>y</Code>, "A key, or series: key, name, tone, brand, previous", "Required"],
            [<Code key="d" copy>label</Code>, "What the chart is, for screen readers", "Required"],
            [<Code key="e" copy>format</Code>, "count, money, percent, duration", "count"],
            [<Code key="f" copy>size</Code>, "small, large", "large"],
            [<Code key="g" copy>marks</Code>, "Lines at values: value, label, tone", "None"],
            [<Code key="h" copy>partial</Code>, "The last row is a period still running", "false"],
            [<Code key="i" copy>onSelect</Code>, "A point or bar pressed, or Enter on the one in focus", "None"],
            [<Code key="j" copy>horizontal</Code>, "Names down the side, a line for each bar", "false"],
          ]}
        />
      </Section>
      <Source name="bar-chart" />
    </Doc>
  );
}
