import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "One number, and how it moved.";

export const metadata = docMetadata("Stat", LEAD, "/pages/stat/");

export default function Page() {
  return (
    <Doc path="/pages/stat/" name="Stat" lead={LEAD}>
      <Section name="A row">
        <Example name="stat/row" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>label</Code>, "What the number is", "Required"],
            [<Code key="b" copy>value</Code>, "The number. Left out while loading", "Required"],
            [<Code key="c" copy>format</Code>, "count, money, percent, duration", "count"],
            [<Code key="d" copy>previous</Code>, "The same measure, the period before", "None"],
            [<Code key="e" copy>goodWhen</Code>, "up, down", "up"],
            [<Code key="f" copy>trend</Code>, "The values that led here", "None"],
          ]}
        />
      </Section>
      <Source name="stat" />
    </Doc>
  );
}
