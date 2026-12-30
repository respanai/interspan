import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Parts of a whole over time, stacked.";

export const metadata = docMetadata("AreaChart", LEAD, "/pages/area-chart/");

export default function Page() {
  return (
    <Doc path="/pages/area-chart/" name="AreaChart" lead={LEAD}>
      <Section name="Stacked">
        <Example name="areachart/stacked" />
      </Section>
      <Section name="Props">
        <Props
        of="AreaChart"
        rows={[
          ["data", "Rows, in order along x. Left out while loading"],
          ["loading", "Other rows are on their way: the ones drawn go faint and keep their place"],
          ["x", "A key: dates, ISO date strings, numbers or names"],
          ["y", "A key, or series: key, name, tone, brand, previous"],
          ["label", "What the chart is, for screen readers"],
          ["format", "count, money, percent, duration, or a currency: { money: \"EUR\" }", "count"],
          ["size", "small, large", "large"],
          ["timeZone", "Where its days and hours are counted, such as \"UTC\". An hour is read with its zone, and a day where the TimeZone around it is another", "The reader’s"],
          ["marks", "Lines at values: value, label, tone"],
          ["partial", "The last row is a period still running"],
          ["onSelect", "A point or bar pressed, or Enter on the one in focus. Given the row, and the key of the series pressed"],
          ["onZoom", "A range chosen by dragging, or with Shift and the arrow keys. Given its first and last rows"],
          ["onHiddenChange", "Makes each series’ name a button that hides it. hidden holds the keys"],
        ]}
      />
      </Section>
      <Source name="line-chart" />
    </Doc>
  );
}
