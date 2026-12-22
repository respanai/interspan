import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A trend in the space of a word.";

export const metadata = docMetadata("Sparkline", LEAD, "/pages/sparkline/");

export default function Page() {
  return (
    <Doc path="/pages/sparkline/" name="Sparkline" lead={LEAD}>
      <Section name="In a table">
        <Example name="sparkline/table" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>values</Code>, "Numbers, null for a gap", "Required"],
            [<Code key="b" copy>tone</Code>, "neutral, success, warning, error", "neutral"],
            [<Code key="c" copy>label</Code>, "Names the trend; without it the line is decoration", "None"],
            [<Code key="d" copy>points</Code>, "What each value is (a day, an hour), shown in the tip", "None"],
            [<Code key="e" copy>format</Code>, 'count, money, percent, duration, or a currency: { money: "EUR" }', "count"],
          ]}
        />
      </Section>
      <Source name="sparkline" />
    </Doc>
  );
}
