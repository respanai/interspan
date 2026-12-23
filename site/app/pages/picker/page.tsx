import { Code, Table, Text } from "interspan/pages";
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
      <Section name="As a filter">
        <Example name="picker/filter" />
        <Text size="body">
          With <Code>all</Code> it says what it lets through, then names itself once something is picked, with a cross to clear it. For a
          row of them, use Filters.
        </Text>
      </Section>
      <Section name="With marks">
        <Example name="picker/icons" />
      </Section>
      <Section name="Span of days">
        <Example name="picker/range" />
      </Section>
      <Section name="Searched elsewhere">
        <Example name="picker/load" />
        <Text size="body">
          For a list too long to send, <Code>load</Code> is asked for matches as someone types, and <Code>options</Code> is what shows
          before. It waits for a rest in the typing and drops late answers. Throw to say it failed: type “down” to see it. An option takes a{" "}
          <Code>note</Code> and a <Code>group</Code>, and <Code>action</Code> holds the foot of the list.
        </Text>
      </Section>
      <Section name="Beside a name">
        <Example name="picker/crumb" />
        <Text size="body">
          With an <Code>icon</Code> only the mark shows, where the choice already stands beside it.
        </Text>
      </Section>
      <Section name="In a form">
        <Example name="picker/field" />
        <Text size="body">
          <Code>variant=&quot;field&quot;</Code> is a Field&apos;s box, for a list to search. A short one is a Select.{" "}
          <Code>allowTyped</Code> takes a name the list does not know.
        </Text>
      </Section>
      <Section name="Span by the hour">
        <Example name="picker/hours" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="k" copy>kind</Code>, "one, many, range", "Required"],
            [<Code key="l" copy>label</Code>, "What is picked. Shown soft before the choice.", "Required"],
            [<Code key="v" copy>value, onChange</Code>, "one: a value. many: values, none means all. range: a preset or from and to.", "Required"],
            [<Code key="o" copy>options</Code>, "value, label, icon, note, group, count. one and many. A search line shows from nine.", "Required"],
            [<Code key="lo" copy>load</Code>, "one and many: finds options for the words typed. A promise of options", "None"],
            [<Code key="sf" copy>searchFor</Code>, "What to type, in the empty search line", "Search"],
            [<Code key="at" copy>allowTyped</Code>, "one: what was typed can be picked as it is", "false"],
            [<Code key="ac" copy>action</Code>, "name, icon, onSelect. A step at the foot of the list", "None"],
            [<Code key="ic" copy>icon</Code>, "A mark alone in place of the words", "None"],
            [<Code key="i" copy>options.icon</Code>, "A mark before its label, as a provider's logo. Every row keeps its room when one has it. kind one shows it before the choice once picked.", "None"],
            [<Code key="n" copy>noun</Code>, "many: the plural it counts in, as in All models and 3 models. It stands for the label.", "Required, or all"],
            [<Code key="al" copy>all</Code>, "one, many: makes it a filter. What it says while nothing is picked, as in All projects.", "None"],
            [<Code key="p" copy>presets</Code>, "range: value, label. Custom is added after them.", "Required"],
            [<Code key="l" copy>latest</Code>, "range: the last day that can be picked, such as today (YYYY-MM-DD)", "None"],
            [<Code key="by" copy>by</Code>, "range: day, or hour for a time at each end (YYYY-MM-DDThh:mm)", "day"],
            [<Code key="z" copy>zone</Code>, "range: the zone its times are read in, shown under them", "None"],
            [<Code key="va" copy>validate</Code>, "range: what is wrong with a custom span. It holds Apply", "None"],
            [<Code key="h" copy>hideLabel</Code>, "Read out but not shown, where the choice says it alone", "false"],
            [<Code key="v" copy>variant</Code>, "secondary, or plain: no fill, for a choice made in a table’s row or a sidebar. one also takes field", "secondary"],
            [<Code key="fi" copy>name, placeholder, error, size, fill</Code>, "field: as in Select", "None"],
            [<Code key="cho" copy>chosen</Code>, "one, many: the name of a picked value that options or load do not hold yet", "None"],
            [<Code key="frm" copy>required, hint, onBlur</Code>, "field: as in Select", "None"],
            [<Code key="d" copy>disabled</Code>, "true, false", "false"],
          ]}
        />
      </Section>
      <Source name="picker" />
    </Doc>
  );
}
