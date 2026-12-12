import { Code, List, Table } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "List" };

export default function Page() {
  return (
    <Doc path="/paper/list/" name="List" lead="A marker in the margin, the text on the measure. Bullets for things in no order, numbers for steps.">
      <Section name="Bullet">
        <Example stack code={`<List variant="bullet" items={["Streaming video in", "Answers in plain language", "Memory without a limit"]} />`}>
          <List variant="bullet" items={["Streaming video in", "Answers in plain language", "Memory without a limit"]} />
        </Example>
      </Section>
      <Section name="Number">
        <Example stack code={`<List variant="number" items={["Create an API key", "Point Span-03 at a stream", "Ask a question"]} />`}>
          <List variant="number" items={["Create an API key", "Point Span-03 at a stream", "Ask a question"]} />
        </Example>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>variant</Code>, "bullet, number", "Required"],
            [<Code key="2" copy>items</Code>, "One entry per line.", "Required"],
          ]}
        />
      </Section>
      <Source name="list" />
    </Doc>
  );
}
