import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "One box per character.";

export const metadata = docMetadata("OneTimeCode", LEAD, "/pages/one-time-code/");

export default function Page() {
  return (
    <Doc path="/pages/one-time-code/" name="OneTimeCode" lead={LEAD}>
      <Section name="Example">
        <Example name="onetimecode/basic" />
      </Section>
      <Section name="Letters and digits">
        <Example name="onetimecode/letters" />
      </Section>
      <Section name="Error">
        <Example name="onetimecode/error" />
      </Section>
      <Section name="Props">
        <Props
        of="OneTimeCode"
        rows={[
          ["label", "What the code is for."],
          ["name", "The form field’s name."],
          ["length", "4, 6, 8", "6"],
          ["characters", "digits, letters and digits", "digits"],
          ["value", "The code, when the page holds it: to clear it after a wrong code.", "Its own"],
          ["onChange", "Runs with the cleaned code on every change."],
          ["onComplete", "Runs with the code once every box is filled."],
          ["error", "What is wrong."],
          ["required, disabled", "true, false"],
        ]}
      />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["A digit or letter", "Fills the next box."],
            ["Backspace", "Clears the last box."],
            ["Paste", "Fills every box at once."],
          ]}
        />
      </Section>
      <Source name="one-time-code" />
    </Doc>
  );
}
