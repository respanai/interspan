import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "A label over a few choices, one of which is picked.";

export const metadata = docMetadata("RadioGroup", LEAD, "/pages/radio-group/");

export default function Page() {
  return (
    <Doc path="/pages/radio-group/" name="RadioGroup" lead={LEAD}>
      <Section name="RadioGroup">
        <Example name="radiogroup/basic" />
      </Section>
      <Section name="With descriptions">
        <Example name="radiogroup/described" />
      </Section>
      <Section name="Small">
        <Example name="radiogroup/small" />
      </Section>
      <Section name="Error">
        <Example name="radiogroup/error" />
      </Section>
      <Section name="Props">
        <Props
        of="RadioGroup"
        rows={[
          ["label", "What the choice is."],
          ["name", "The form field’s name."],
          ["options", "value, label, icon, description, disabled"],
          ["value, onChange", "The choice, owned by the page."],
          ["defaultValue", "The first choice, kept by the group."],
          ["size", "small, large", "small in an app, else large"],
          ["disabled", "true, false"],
          ["required", "true, false"],
          ["error", "What is wrong."],
          ["onBlur", "Runs when it is left, to check it then"],
        ]}
      />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Arrow keys", "Pick the next or previous choice."],
            ["Tab", "Leaves the group."],
          ]}
        />
      </Section>
      <Source name="radio-group" />
    </Doc>
  );
}
