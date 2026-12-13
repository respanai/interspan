import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "LinkCard" };

export default function Page() {
  return (
    <Doc path="/pages/link-card/" name="LinkCard" lead="A link to one thing elsewhere: its name, and its logo and one line if it has them. Cards in a Grid share a height.">
      <Section name="LinkCard">
        <Example name="linkcard/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="0" copy>href</Code>, "Where it goes.", "Required"],
            [<Code key="1" copy>logo</Code>, "A small mark, drawn in a square.", "None"],
            [<Code key="2" copy>name</Code>, "What it is.", "Required"],
            [<Code key="3" copy>description</Code>, "One line about it.", "None"],
          ]}
        />
      </Section>
      <Source name="link-card" />
    </Doc>
  );
}
