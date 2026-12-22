import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Values over time, one line per series.";

export const metadata = docMetadata("LineChart", LEAD, "/pages/line-chart/");

export default function Page() {
  return (
    <Doc path="/pages/line-chart/" name="LineChart" lead={LEAD}>
      <Section name="One series">
        <Example name="linechart/basic" />
      </Section>
      <Section name="Against the period before">
        <Example name="linechart/compare" />
      </Section>
      <Section name="Several series">
        <Example name="linechart/series" />
      </Section>
      <Section name="Providers">
        <Example name="linechart/providers" />
      </Section>
      <Section name="Forecast and its range">
        <Example name="linechart/forecast" />
      </Section>
      <Section name="Drag to zoom">
        <Example name="linechart/zoom" />
      </Section>
      <Section name="Another currency, counted in UTC">
        <Example name="linechart/zone" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>data</Code>, "Rows, in order along x. Left out while loading", "Required"],
            [<Code key="a2" copy>loading</Code>, "Other rows are on their way: the ones drawn go faint and keep their place", "false"],
            [<Code key="b" copy>x</Code>, "A key: dates, ISO date strings, numbers or names", "Required"],
            [<Code key="c" copy>y</Code>, "A key, or series: key, name, tone, brand, previous, forecast, range", "Required"],
            [<Code key="d" copy>label</Code>, "What the chart is, for screen readers", "Required"],
            [<Code key="e" copy>format</Code>, 'count, money, percent, duration, or a currency: { money: "EUR" }', "count"],
            [<Code key="f" copy>size</Code>, "small, large", "large"],
            [<Code key="tz" copy>timeZone</Code>, 'Where its days and hours are counted, such as "UTC"', "The reader's"],
            [<Code key="g" copy>marks</Code>, "Lines at values: value, label, tone", "None"],
            [<Code key="h" copy>partial</Code>, "The last row is a period still running", "false"],
            [<Code key="i" copy>onSelect</Code>, "A point or bar pressed, or Enter on the one in focus. Given the row, and the key of the series pressed", "None"],
            [<Code key="z" copy>onZoom</Code>, "A range chosen by dragging, or with Shift and the arrow keys. Given its first and last rows", "None"],
            [<Code key="h1" copy>onHiddenChange</Code>, "Makes each series' name a button that hides it. hidden holds the keys", "None"],
          ]}
        />
      </Section>
      <Source name="line-chart" />
    </Doc>
  );
}
