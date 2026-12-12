import { Code, List, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Bullets or numbers in the margin, text on the measure.";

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
