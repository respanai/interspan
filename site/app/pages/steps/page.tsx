import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Steps" };

export default function Page() {
  return (
    <Doc path="/pages/steps/" name="Steps" lead="Steps to follow in order. The numbers hang in the gutter, and each heading is an anchor.">
      <Section name="Steps">
        <Example name="steps/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="0" copy>items</Code>, "title, content", "Required"],
          ]}
        />
      </Section>
      <Source name="steps" />
    </Doc>
  );
}
