import { Code, List, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Bullets, numbers, ruled lines or a compact plain list.";

export const metadata = docMetadata("List", LEAD, "/pages/list/");

export default function Page() {
  return (
    <Doc path="/pages/list/" name="List" lead={LEAD}>
      <Section name="Bullet">
        <Example name="list/bullet" />
      </Section>
      <Section name="Number">
        <Example name="list/number" />
      </Section>
      <Section name="Ruled in two columns">
        <Example name="list/ruled" />
      </Section>
      <Section name="Plain">
        <Example name="list/plain" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="1" copy>variant</Code>, "bullet, number, ruled, plain. Plain has no marks, rules or insets and keeps items 8 apart", "Required"],
            [<Code key="2" copy>items</Code>, "One entry per line.", "Required"],
            [<Code key="3" copy>columns</Code>, "1, 2. Two read across and are one on a phone.", "1"],
          ]}
        />
      </Section>
      <Source name="list" />
    </Doc>
  );
}
