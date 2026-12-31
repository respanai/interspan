import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "A box to tick beside what it means.";

export const metadata = docMetadata("Checkbox", LEAD, "/pages/checkbox/");

export default function Page() {
  return (
    <Doc path="/pages/checkbox/" name="Checkbox" lead={LEAD}>
      <Section name="Checkbox">
        <Example name="checkbox/basic" />
      </Section>
      <Section name="Small and disabled">
        <Example name="checkbox/disabled" />
      </Section>
      <Section name="Error">
        <Example name="checkbox/error" />
      </Section>
      <Section name="Props">
        <Props
        of="Checkbox"
        rows={[
          ["label", "What ticking it means."],
          ["icon", "A mark before the label: a person’s Avatar, where a list picks people"],
          ["name", "The form field’s name."],
          ["size", "small, large", "small in an app, else large"],
          ["checked, onChange", "Ticked or not, owned by the page."],
          ["defaultChecked", "true, false"],
          ["required", "true, false"],
          ["disabled", "true, false"],
          ["error", "What is wrong."],
          ["hint", "One line under it that says what to know before choosing"],
          ["ref", "The box itself, to focus it"],
          ["onBlur", "Runs when it is left, to check it then"],
        ]}
      />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Space", "Ticks or clears the box."],
          ]}
        />
      </Section>
      <Source name="checkbox" />
    </Doc>
  );
}
