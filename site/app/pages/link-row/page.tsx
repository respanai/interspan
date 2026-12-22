import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "LinkRow" };

export default function Page() {
  return (
    <Doc path="/pages/link-row/" name="LinkRow" lead="The categories of an index, the current one marked.">
      <Section name="LinkRow">
        <Example name="linkrow/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>label</Code>, "Names the row for a screen reader: Categories.", "Required"],
            [<Code key="1" copy>items</Code>, "name, href", "Required"],
            [<Code key="2" copy>current</Code>, "The href of the page you are on.", "Required"],
          ]}
        />
      </Section>
      <Source name="link-row" />
    </Doc>
  );
}
