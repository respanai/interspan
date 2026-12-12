import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Breadcrumb" };

export default function Page() {
  return (
    <Doc path="/pages/breadcrumb/" name="Breadcrumb" lead="Where a page sits, from the top down to it. The last is the page you are on.">
      <Section name="Breadcrumb">
        <Example name="breadcrumb/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="0" copy>items</Code>, "name, href", "Required"],
          ]}
        />
      </Section>
      <Source name="breadcrumb" />
    </Doc>
  );
}
