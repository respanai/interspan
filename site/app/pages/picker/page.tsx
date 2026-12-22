import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Picker" };

export default function Page() {
  return (
    <Doc path="/pages/picker/" name="Picker" lead="What a toolbar picks with: one look for one choice, many, or a span of days.">
      <Section name="In a toolbar">
        <Example name="picker/basic" />
      </Section>
      <Section name="Many, with search">
        <Example name="picker/search" />
      </Section>
      <Section name="With marks">
        <Example name="picker/icons" />
      </Section>
      <Section name="Span of days">
        <Example name="picker/range" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="k" copy>kind</Code>, "one, many, range", "Required"],
            [<Code key="l" copy>label</Code>, "What is picked. Shown soft before the choice.", "Required"],
            [<Code key="v" copy>value, onChange</Code>, "one: a value. many: values, none means all. range: a preset or from and to.", "Required"],
            [<Code key="o" copy>options</Code>, "value, label, icon. one and many. A search line shows from nine.", "Required"],
            [<Code key="i" copy>icon</Code>, "In an option: a mark before its label, as a provider's logo. Every row keeps its room when one has it. kind one shows it before the choice once picked.", "None"],
            [<Code key="n" copy>noun</Code>, "many: the plural it counts in, as in All models and 3 models. It stands for the label.", "Required"],
            [<Code key="p" copy>presets</Code>, "range: value, label. Custom is added after them.", "Required"],
            [<Code key="l" copy>latest</Code>, "range: the last day that can be picked, such as today (YYYY-MM-DD)", "None"],
            [<Code key="h" copy>hideLabel</Code>, "Read out but not shown, where the choice says it alone", "false"],
            [<Code key="v" copy>variant</Code>, "secondary, or plain: no fill, for a choice made in a table’s row or a sidebar", "secondary"],
            [<Code key="d" copy>disabled</Code>, "true, false", "false"],
          ]}
        />
      </Section>
      <Source name="picker" />
    </Doc>
  );
}
