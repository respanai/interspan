import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Checkbox" };

export default function Page() {
  return (
    <Doc path="/pages/checkbox/" name="Checkbox" lead="A box to tick beside what it means.">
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>label</Code>, "What ticking it means.", "Required"],
            [<Code key="1" copy>name</Code>, "The form field's name.", "Required"],
            [<Code key="s" copy>size</Code>, "small, large", "small in an app, else large"],
            [<Code key="2" copy>checked, onChange</Code>, "Ticked or not, owned by the page.", "None"],
            [<Code key="3" copy>defaultChecked</Code>, "true, false", "false"],
            [<Code key="4" copy>required</Code>, "true, false", "false"],
            [<Code key="d" copy>disabled</Code>, "true, false", "false"],
            [<Code key="5" copy>error</Code>, "What is wrong.", "None"],
            [<Code key="hint" copy>hint</Code>, "One line under it that says what to know before choosing", "None"],
            [<Code key="blur" copy>onBlur</Code>, "Runs when it is left, to check it then", "None"],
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
