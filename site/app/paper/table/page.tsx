import { Code, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Table" };

export default function Page() {
  return (
    <Doc path="/paper/table/" name="Table" lead="Rows on hairlines. Words start on the left, numbers end on the right.">
      <Section name="Table">
        <Example
          stack
          code={`<Table
  columns={[
    { name: "Size" },
    { name: "Height", align: "end" },
    { name: "Side padding", align: "end" },
  ]}
  rows={[
    ["Small", "32px", "12px"],
    ["Large", "44px", "16px"],
  ]}
/>`}
        >
          <Table
            columns={[{ name: "Size" }, { name: "Height", align: "end" }, { name: "Side padding", align: "end" }]}
            rows={[
              ["Small", "32px", "12px"],
              ["Large", "44px", "16px"],
            ]}
          />
        </Example>
        <Text size="body">
          The only lines are the ones between rows. Column names are soft. Digits are the same width, so numbers line up.
          A table wider than a phone scrolls sideways inside itself.
        </Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>columns</Code>, "A name for each column. align end for numbers, tone soft for a quiet column, narrow for a mark or one word, nowrap to keep it on one line.", "Required"],
            [<Code key="2" copy>rows</Code>, "One cell per column, in order.", "Required"],
          ]}
        />
      </Section>
      <Source name="table" />
    </Doc>
  );
}
