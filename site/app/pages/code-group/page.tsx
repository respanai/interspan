import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "One piece of code written several ways.";

export const metadata = docMetadata("CodeGroup", LEAD, "/pages/code-group/");

export default function Page() {
  return (
    <Doc path="/pages/code-group/" name="CodeGroup" lead={LEAD}>
      <Section name="CodeGroup">
        <Example name="codegroup/basic" />
      </Section>
      <Section name="Synced">
        <Example name="codegroup/synced" />
      </Section>
      <Section name="Props">
        <Props
        of="CodeGroup"
        rows={[
          ["label", "What the names choose between."],
          ["items", "name, code"],
          ["syncKey", "Shared by groups that change together."],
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
