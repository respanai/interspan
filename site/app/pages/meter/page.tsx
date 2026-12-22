import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "How much of a limit is used.";

export const metadata = docMetadata("Meter", LEAD, "/pages/meter/");

export default function Page() {
  return (
    <Doc path="/pages/meter/" name="Meter" lead={LEAD}>
      <Section name="Three levels">
        <Example name="meter/basic" />
      </Section>
      <Section name="Part of a whole">
        <Example name="meter/share" />
      </Section>
      <Section name="Against a goal">
        <Example name="meter/goal" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>label</Code>, "What is measured", "Required"],
            [<Code key="b" copy>value</Code>, "How much is used", "Required"],
            [<Code key="c" copy>max</Code>, "The limit", "Required"],
            [<Code key="d" copy>format</Code>, 'count, money, percent, duration, or a currency: { money: "EUR" }', "count"],
          ]}
        />
      </Section>
      <Source name="meter" />
    </Doc>
  );
}
