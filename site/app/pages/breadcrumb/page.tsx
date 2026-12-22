import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Breadcrumb" };

export default function Page() {
  return (
    <Doc path="/pages/breadcrumb/" name="Breadcrumb" lead="Where a page sits, from the top down to it.">
      <Section name="Breadcrumb">
        <Example name="breadcrumb/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="0" copy>
                items
              </Code>,
              "name, href",
              "Required",
            ],
            [
              <Code key="n0" copy>
                items[].onSelect
              </Code>,
              "Instead of href: a place inside this page, such as a folder",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="breadcrumb" />
    </Doc>
  );
}
