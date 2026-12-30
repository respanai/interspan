import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "What narrows a page or a table, in one row.";

export const metadata = docMetadata("Filters", LEAD, "/pages/filters/");

export default function Page() {
  return (
    <Doc path="/pages/filters/" name="Filters" lead={LEAD} wide>
      <Section name="Over a table">
        <Example name="filters/basic" />
        <Text size="body">
          <Code>value</Code> holds only what is set, by each field’s <Code>key</Code>. It changes in one call, Clear all too, so it can
          go to an address as it is.
        </Text>
      </Section>
      <Section name="More than five">
        <Example name="filters/more" />
        <Text size="body">
          Past five fields, the rest wait in More filters until they are set. Put the most used first. A <Code>defaultValue</Code> stands
          while nothing is picked, and has no cross.
        </Text>
      </Section>
      <Section name="Kinds">
        <Table
          columns={[{ name: "Kind", nowrap: true }, { name: "For" }, { name: "Value", nowrap: true }]}
          rows={[
            ["one", "One from a list", <Code key="v">string</Code>],
            ["many", "Any number from a list", <Code key="v">string[]</Code>],
            ["text", "Words typed", <Code key="v">string</Code>],
            ["compare", "How, and with what", <Code key="v">{"{ operator, value }"}</Code>],
            ["range", "From one number to another", <Code key="v">{"{ min, max }"}</Code>],
          ]}
        />
      </Section>
      <Section name="Props">
        <Props
          of="Filters"
          rows={[
            ["fields", "The fields, in the order they stand. A false one is left out."],
            ["value, onChange", "What is set, by key. {} filters nothing."],
            ["hideClear", "Leaves out Clear all, where the page has one that clears its search too"],
          ]}
        />
      </Section>
      <Section name="A field">
        <Shape
          name="Field"
          rows={[
            ["kind, key, label", "Its kind, its key in value and its name", "Required"],
            ["all", "one, many: what it says while not set, as in All projects", "Required"],
            ["defaultValue", "one: in place of all, the option that stands while nothing is picked"],
            ["options", "one, many: as in Picker. compare: the values to pick from, in place of typing", "Required"],
            ["load, searchFor", "one, many: as in Picker. A field with load always stands in the row"],
            ["chosen", "one, many: the name of a set value that options or load do not hold, as when it comes from the URL"],
            ["allowTyped, action", "one: as in Picker"],
            ["operators", "compare: value, label. One alone is not asked for", "Required"],
            ["input", "compare: number, text", "Required"],
            ["unit", "compare, range: text, side"],
            ["presets", "range: label, min, max. A set one reads by its label"],
            ["placeholder", "text, compare"],
            ["validate", "text, compare: what is wrong with it. It holds Apply"],
          ]}
        />
      </Section>
      <Source name="filters" />
    </Doc>
  );
}
