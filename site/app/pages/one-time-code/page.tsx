import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="1" copy>label</Code>, "What the code is for.", "Required"],
            [<Code key="2" copy>name</Code>, "The form field's name.", "Required"],
            [<Code key="3" copy>length</Code>, "4, 6, 8", "6"],
            [<Code key="6" copy>characters</Code>, "digits, letters and digits", "digits"],
            [<Code key="7" copy>value</Code>, "The code, when the page holds it: to clear it after a wrong code.", "Its own"],
            [<Code key="8" copy>onChange</Code>, "Runs with the cleaned code on every change.", "None"],
            [<Code key="4" copy>onComplete</Code>, "Runs with the code once every box is filled.", "None"],
            [<Code key="5" copy>error</Code>, "What is wrong.", "None"],
            [<Code key="req" copy>required, disabled</Code>, "true, false", "false"],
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
