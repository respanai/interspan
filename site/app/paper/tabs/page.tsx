import { Code, CodeBlock, Table, Tabs, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Tabs" };

export default function Page() {
  return (
    <Doc path="/paper/tabs/" name="Tabs" lead="Views of one thing, one open at a time. The open name is in ink on a line of its own.">
      <Section name="Tabs">
        <Example
          stack
          code={`<Tabs
  label="Install"
  tabs={[
    { name: "Python", content: <CodeBlock code="pip install respan" /> },
    { name: "TypeScript", content: <CodeBlock code="npm install respan" /> },
  ]}
/>`}
        >
          <Tabs
            label="Install"
            tabs={[
              { name: "Python", content: <CodeBlock code="pip install respan" /> },
              { name: "TypeScript", content: <CodeBlock code="npm install respan" /> },
            ]}
          />
        </Example>
        <Text size="body">Left and right arrows move between the names. Use tabs for the same thing in other forms, not for steps.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>label</Code>, "What the tabs are views of, for a screen reader.", "Required"],
            [<Code key="2" copy>tabs</Code>, "A name and its content for each.", "Required"],
          ]}
        />
      </Section>
      <Source name="tabs" />
    </Doc>
  );
}
