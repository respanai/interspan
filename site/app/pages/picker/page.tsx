import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "What a toolbar picks with: one look for one choice, many, or a span of days.";

export const metadata = docMetadata("Picker", LEAD, "/pages/picker/");

export default function Page() {
  return (
    <Doc path="/pages/picker/" name="Picker" lead={LEAD}>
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
          <Code>variant=“field”</Code> is a Field’s box, for a list to search. A short one is a Select.{" "}
          <Code>allowTyped</Code> takes a name the list does not know.
        </Text>
      </Section>
      <Section name="Span by the hour">
        <Example name="picker/hours" />
      </Section>
      <Section name="Props">
        <Props
        of="Picker"
        rows={[
          ["kind", "one, many, range"],
          ["label", "What is picked. Shown soft before the choice."],
          ["value, onChange", "one: a value. many: values, none means all. range: a preset or from and to."],
          ["options", "value, label, icon, note, group, count. one and many. A search line shows from nine.", "Required"],
          ["load", "one and many: finds options for the words typed. A promise of options"],
          ["searchFor", "What to type, in the empty search line", "Search"],
          ["allowTyped", "one: what was typed can be picked as it is"],
          ["action", "name, icon, onSelect. A step at the foot of the list"],
          ["icon", "A mark alone in place of the words"],
          ["options.icon", "A mark before its label, as a provider’s logo. Every row keeps its room when one has it. kind one shows it before the choice once picked."],
          ["noun", "many: the plural it counts in, as in All models and 3 models. It stands for the label.", "Required, or all"],
          ["all", "one, many: makes it a filter. What it says while nothing is picked, as in All projects."],
          ["presets", "range: value, label. Custom is added after them.", "Required"],
          ["latest", "range: the last day that can be picked, such as today (YYYY-MM-DD)"],
          ["by", "range: day, or hour for a time at each end (YYYY-MM-DDThh:mm)", "day"],
          ["zone", "range: the zone its times are read in, shown under them"],
          ["validate", "range: what is wrong with a custom span. It holds Apply"],
          ["steady", "As wide closed as its longest choice, so nothing beside it moves. Its first row clears it, not a cross"],
          ["hideLabel", "Read out but not shown, where the choice says it alone"],
          ["variant", "secondary, or plain: no fill, for a choice made in a table’s row or a sidebar. one also takes field", "secondary"],
          ["name, placeholder, error, size, fill", "field: as in Select"],
          ["chosen", "one, many: the name of a picked value that options or load do not hold yet"],
          ["required, hint, onBlur", "field: as in Select"],
          ["disabled", "true, false"],
        ]}
      />
      </Section>
      <Source name="picker" />
    </Doc>
  );
}
