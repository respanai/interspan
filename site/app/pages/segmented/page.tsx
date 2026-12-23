import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A tool's few modes side by side, one chosen.";

export const metadata = docMetadata("Segmented", LEAD, "/pages/segmented/");

export default function Page() {
  return (
    <Doc path="/pages/segmented/" name="Segmented" lead={LEAD}>
      <Section name="Segmented">
        <Example name="segmented/basic" />
      </Section>
      <Section name="With keys">
        <Example name="segmented/keys" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>label</Code>, "What the modes are, read out.", "Required"],
            [<Code key="1" copy>options</Code>, "value, label, keys (the tool's shortcut, shown as a cap); two to five", "Required"],
            [<Code key="2" copy>value, onChange</Code>, "The chosen mode, owned by the page.", "Required"],
            [<Code key="3" copy>hideLabel</Code>, "The label is read out, not shown: a tool in a toolbar. False shows it over the options, as a field's: a setting in a form.", "true"],
            [<Code key="off" copy>disabled</Code>, "true, false", "false"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Arrow keys", "Choose the next or previous mode."],
            ["Tab", "Leaves the row."],
          ]}
        />
      </Section>
      <Source name="segmented" />
    </Doc>
  );
}
