import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Select" };

export default function Page() {
  return (
    <Doc path="/pages/select/" name="Select" lead="A label, one choice from a list and a place for one error, in a form. A toolbar uses Picker.">
      <Section name="Select">
        <Example name="select/basic" />
      </Section>
      <Section name="Error">
        <Example name="select/error" />
      </Section>
      <Section name="Sizes">
        <Example name="select/sizes" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="s" copy>size</Code>, "small in a dense form row, large in a form: the heights and text of Button", "small in an app, else large"],
            [<Code key="0" copy>label</Code>, "What the choice is.", "Required"],
            [<Code key="1" copy>name</Code>, "The form field's name.", "Required"],
            [<Code key="2" copy>options</Code>, "value, label", "Required"],
            [<Code key="3" copy>value, onChange</Code>, "The choice, owned by the page.", "None"],
            [<Code key="mark" copy>valueIcon</Code>, "Show a mark for the current value. A filled select keeps the label beside it. Native options keep their names.", "None"],
            [<Code key="4" copy>defaultValue</Code>, "The first choice, kept by the select.", "None"],
            [<Code key="5" copy>placeholder</Code>, "Shown faint until something is chosen.", "None"],
            [<Code key="6" copy>required</Code>, "true, false", "false"],
            [<Code key="7" copy>error</Code>, "What is wrong.", "None"],
            [<Code key="8" copy>disabled</Code>, "A choice this person may not change", "false"],
            [<Code key="9" copy>hideLabel</Code>, "Read out but not shown, where a heading or column already names it", "false"],
            [<Code key="hint" copy>hint</Code>, "One line under it that says what to know before choosing", "None"],
            [<Code key="blur" copy>onBlur</Code>, "Runs when it is left, to check it then", "None"],
            [<Code key="10" copy>fill</Code>, "Fills what holds it, past four columns, beside Fields with fill", "false"],
          ]}
        />
      </Section>
      <Source name="select" />
    </Doc>
  );
}
