import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "LinkRow" };

export default function Page() {
  return (
    <Doc path="/pages/link-row/" name="LinkRow" lead="A row of links with the page you are on marked: the categories of an index. Each is a page, so these are links, not tabs.">
      <Section name="LinkRow">
        <Example name="linkrow/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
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
