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
      <Section name="With a line">
        <Example name="barchart/line" />
      </Section>
      <Section name="Lying down">
        <Example name="barchart/horizontal" />
      </Section>
      <Section name="A value at the end of each bar">
        <Example name="barchart/values" />
      </Section>
      <Section name="Rows that lead somewhere">
        <Example name="barchart/links" />
      </Section>
      <Section name="Under zero">
        <Example name="barchart/negative" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>data</Code>, "Rows, in order along x. Left out while loading", "Required"],
            [<Code key="a2" copy>loading</Code>, "Other rows are on their way: the ones drawn go faint and keep their place", "false"],
            [<Code key="b" copy>x</Code>, "A key: dates, ISO date strings, numbers or names", "Required"],
            [<Code key="c" copy>y</Code>, "A key, or series: key, name, tone, brand, previous", "Required"],
            [<Code key="d" copy>label</Code>, "What the chart is, for screen readers", "Required"],
            [<Code key="e" copy>format</Code>, 'count, money, percent, duration, or a currency: { money: "EUR" }', "count"],
            [<Code key="f" copy>size</Code>, "small, large", "large"],
            [<Code key="tz" copy>timeZone</Code>, 'Where its days and hours are counted, such as "UTC"', "The reader's"],
            [<Code key="g" copy>marks</Code>, "Lines at values: value, label, tone", "None"],
            [<Code key="h" copy>partial</Code>, "The last row is a period still running", "false"],
            [<Code key="i" copy>onSelect</Code>, "A point or bar pressed, or Enter on the one in focus. Given the row, and the key of the series pressed", "None"],
            [<Code key="z" copy>onZoom</Code>, "Standing: a range chosen by dragging, or with Shift and the arrow keys. Given its first and last rows", "None"],
            [<Code key="h1" copy>onHiddenChange</Code>, "Makes each series' name a button that hides it. hidden holds the keys", "None"],
            [<Code key="k" copy>line</Code>, "A series drawn as a line over the bars. With a format of its own, it is read off a second axis", "None"],
            [<Code key="j" copy>horizontal</Code>, "Names down the side, a line for each bar", "false"],
            [<Code key="v" copy>values</Code>, "Lying down: each bar's value at its end of the chart, in place of the axis", "false"],
            [<Code key="l" copy>href</Code>, "Lying down: the key of where a row leads. Its name is the link", "None"],
            [<Code key="m" copy>current</Code>, "Lying down: the x of the row chosen, which stays marked", "None"],
          ]}
        />
      </Section>
      <Source name="bar-chart" />
    </Doc>
  );
}
