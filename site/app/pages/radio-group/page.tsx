import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "RadioGroup" };

export default function Page() {
  return (
    <Doc path="/pages/radio-group/" name="RadioGroup" lead="A label over a few choices, one of which is picked.">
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>label</Code>, "What the choice is.", "Required"],
            [<Code key="1" copy>name</Code>, "The form field's name.", "Required"],
            [<Code key="2" copy>options</Code>, "value, label, description, disabled", "Required"],
            [<Code key="3" copy>value, onChange</Code>, "The choice, owned by the page.", "None"],
            [<Code key="4" copy>defaultValue</Code>, "The first choice, kept by the group.", "None"],
            [<Code key="s" copy>size</Code>, "small, large", "small in an app, else large"],
            [<Code key="d" copy>disabled</Code>, "true, false", "false"],
            [<Code key="5" copy>required</Code>, "true, false", "false"],
            [<Code key="6" copy>error</Code>, "What is wrong.", "None"],
            [<Code key="blur" copy>onBlur</Code>, "Runs when it is left, to check it then", "None"],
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
