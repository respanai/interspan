import { Code, CodeBlock, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";

export const metadata = { title: "Code" };

const SAMPLE = `from respan import Respan

client = Respan()
answer = client.span03.ask(stream="rtsp://dock-4", question="Is the bay clear?")`;

export default function Page() {
  return (
    <Doc path="/paper/code/" name="Code" lead="Roboto Mono on a wash. In a sentence, or as lines of their own.">
      <Section name="In a sentence">
        <Example code={`<Text size="body">Set <Code>stream</Code> to the camera’s address.</Text>`}>
          <Text size="body">
            Set <Code>stream</Code> to the camera’s address.
          </Text>
        </Example>
      </Section>
      <Section name="Block">
        <Example stack code={`<CodeBlock code={sample} />`}>
          <CodeBlock code={SAMPLE} />
        </Example>
        <Text size="body">A long line scrolls sideways. It never wraps.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Component", nowrap: true }, { name: "Prop", nowrap: true }, { name: "Values" }]}
          rows={[
            [<Code key="1">Code</Code>, "children", "The name, as text."],
            [<Code key="2">CodeBlock</Code>, <Code key="c">code</Code>, "The lines, as one string."],
          ]}
        />
      </Section>
    </Doc>
  );
}
