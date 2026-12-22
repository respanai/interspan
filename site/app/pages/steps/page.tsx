import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Steps" };

export default function Page() {
  return (
    <Doc path="/pages/steps/" name="Steps" lead="Steps to follow in order.">
      <Section name="Steps">
        <Example name="steps/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>items</Code>, "title, content", "Required"],
          ]}
        />
      </Section>
      <Source name="steps" />
    </Doc>
  );
}
