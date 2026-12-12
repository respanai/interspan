import { Code, List, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "List" };

export default function Page() {
  return (
    <Doc path="/pages/list/" name="List" lead="A marker in the margin, the text on the measure. Bullets for things in no order, numbers for steps.">
      <Section name="Bullet">
        <Example name="list/bullet" />
      </Section>
      <Section name="Number">
        <Example name="list/number" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>variant</Code>, "bullet, number", "Required"],
            [<Code key="2" copy>items</Code>, "One entry per line.", "Required"],
          ]}
        />
      </Section>
      <Source name="list" />
    </Doc>
  );
}
