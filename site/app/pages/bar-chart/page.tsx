import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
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
        <Example name="barchart/parts" />
      </Section>
      <Section name="Rows that lead somewhere">
        <Example name="barchart/links" />
      </Section>
      <Section name="Under zero">
        <Example name="barchart/negative" />
      </Section>
      <Section name="Props">
        <Props
        of="BarChart"
        rows={[
          ["data", "Rows, in order along x. Left out while loading"],
          ["loading", "Other rows are on their way: the ones drawn go faint and keep their place"],
          ["x", "A key: dates, ISO date strings, numbers or names"],
          ["y", "A key, or series: key, name, tone, brand, logo, previous"],
          ["label", "What the chart is, for screen readers"],
          ["format", "count, money, percent, duration, or a currency: { money: \"EUR\" }", "count"],
          ["size", "small, large", "large"],
          ["timeZone", "Where its days and hours are counted, such as \"UTC\". An hour is read with its zone, and a day where the TimeZone around it is another", "The reader’s"],
          ["marks", "Lines at values: value, label, tone"],
          ["partial", "The last row is a period still running"],
          ["onSelect", "A point or bar pressed, or Enter on the one in focus. Given the row, and the key of the series pressed"],
          ["onZoom", "Standing: a range chosen by dragging, or with Shift and the arrow keys. Given its first and last rows"],
          ["onHiddenChange", "Makes each series’ name a button that hides it. hidden holds the keys"],
          ["line", "A series drawn as a line over the bars. With a format of its own, it is read off a second axis"],
          ["horizontal", "Names down the side, a line for each bar"],
          ["values", "Lying down: each bar’s value at its end of the chart, in place of the axis"],
          ["href", "Lying down: the key of where a row leads. Its name is the link"],
          ["logo", "Lying down: the key of the provider whose logo stands before a row’s name, or of a person’s picture, { src }"],
          ["current", "Lying down: the x of the row chosen, which stays marked"],
        ]}
      />
      </Section>
      <Source name="bar-chart" />
    </Doc>
  );
}
