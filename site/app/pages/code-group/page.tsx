import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "CodeGroup" };

export default function Page() {
  return (
    <Doc path="/pages/code-group/" name="CodeGroup" lead="One piece of code written several ways. Groups that share a key keep the same choice.">
      <Section name="CodeGroup">
        <Example name="codegroup/basic" />
      </Section>
      <Section name="Synced">
        <Example name="codegroup/synced" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="0" copy>label</Code>, "What the names choose between.", "Required"],
            [<Code key="1" copy>items</Code>, "name, code", "Required"],
            [<Code key="2" copy>syncKey</Code>, "Shared by groups that change together.", "None"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Arrow left, arrow right", "Moves to the next name."],
            ["Home, End", "Moves to the first or last name."],
          ]}
        />
      </Section>
      <Source name="code-group" />
    </Doc>
  );
}
