import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A tool’s few modes side by side, one chosen.";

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
        <Props
        of="Segmented"
        rows={[
          ["label", "What the modes are, read out."],
          ["options", "value, label, keys (the tool’s shortcut, shown as a cap); two to five"],
          ["value, onChange", "The chosen mode, owned by the page."],
          ["hideLabel", "The label is read out, not shown: a tool in a toolbar. False shows it over the options, as a field’s: a setting in a form.", "true"],
          ["showLabel", "The older way to write hideLabel false"],
          ["disabled", "true, false"],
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
