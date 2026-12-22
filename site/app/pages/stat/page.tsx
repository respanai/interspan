import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "One number, and how it moved.";

export const metadata = docMetadata("Stat", LEAD, "/pages/stat/");

export default function Page() {
  return (
    <Doc path="/pages/stat/" name="Stat" lead={LEAD}>
      <Section name="A row">
        <Example name="stat/row" />
      </Section>
      <Section name="Words and links">
        <Example name="stat/words" />
        <Text size="body">
          <Code>note</Code> says what is behind the number. With <Code>href</Code> the whole stat is a link to its rows. The last one
          is loading: its place is kept.
        </Text>
      </Section>
      <Section name="A definition, and a note that links">
        <Example name="stat/help" />
      </Section>
      <Section name="Change">
        <Example name="stat/change" />
        <Text size="body">
          The same change on its own, for a table or a chart&apos;s head. From ten times over it reads as a multiple. A rate moves in
          points.
        </Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>label</Code>, "What the number is", "Required"],
            [<Code key="b" copy>value</Code>, "The number, or a word. Left out while loading", "Required"],
            [<Code key="b1" copy>help</Code>, "What the label means, under the pointer or in focus", "None"],
            [<Code key="b2" copy>muted</Code>, "Nothing to count: the value in gray", "false"],
            [<Code key="c" copy>format</Code>, 'count, money, percent, duration, or a currency: { money: "EUR" }', "count"],
            [<Code key="d" copy>previous</Code>, "The same measure, the period before. null keeps its line while loading", "None"],
            [<Code key="e" copy>goodWhen</Code>, "up, down, neither", "up"],
            [<Code key="f" copy>trend</Code>, "The values that led here", "None"],
            [<Code key="g" copy>note</Code>, "A few words under the number. Without href it can hold a Link or a <time>", "None"],
            [<Code key="h" copy>href</Code>, "The page with its rows", "None"],
          ]}
        />
      </Section>
      <Section name="Change props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>value</Code>, "The share it moved by: 0.175 is +17.5%. Nothing shows without one", "Required"],
            [<Code key="b" copy>unit</Code>, "percent, points", "percent"],
            [<Code key="c" copy>goodWhen</Code>, "up, down, neither", "up"],
            [<Code key="d" copy>against</Code>, "Read out after it", "the period before"],
          ]}
        />
      </Section>
      <Source name="stat" />
    </Doc>
  );
}
