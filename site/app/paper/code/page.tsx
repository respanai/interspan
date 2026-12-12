import { Code, CodeBlock, Kbd, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Code" };

const SAMPLE = `from respan import Respan

client = Respan()
answer = client.span03.ask(stream="rtsp://dock-4", question="Is the bay clear?")`;

export default function Page() {
  return (
    <Doc path="/paper/code/" name="Code" lead="Roboto Mono on a wash. In a sentence, or as lines of their own.">
      <Section name="In a sentence">
        <Example code={`<Text size="body">Set <Code copy>stream</Code> to the camera’s address.</Text>`}>
          <Text size="body">
            Set <Code copy>stream</Code> to the camera’s address.
          </Text>
        </Example>
      </Section>
      <Section name="Block">
        <CodeBlock code={SAMPLE} />
        <Text size="body">A long line scrolls sideways. It never wraps. Copy shows under a pointer, on focus and always on a touch screen.</Text>
      </Section>
      <Section name="Key">
        <Example code={`<Text size="body">Press <Kbd>Esc</Kbd> to close.</Text>`}>
          <Text size="body">
            Press <Kbd>Esc</Kbd> to close.
          </Text>
        </Example>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Component", nowrap: true }, { name: "Prop", nowrap: true }, { name: "Values" }]}
          rows={[
            [<Code key="1" copy>Code</Code>, "children", "The name, as text."],
            [<Code key="2" copy>CodeBlock</Code>, <Code key="c" copy>code</Code>, "The lines, as one string."],
            [<Code key="3" copy>Kbd</Code>, "children", "The key, as text."],
          ]}
        />
      </Section>
      <Source name="code" />
    </Doc>
  );
}
