import { Callout, Code, Stack, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Callout" };

export default function Page() {
  return (
    <Doc path="/paper/callout/" name="Callout" lead="A note beside the text. One word says what kind it is, in the color of its meaning. No box and no icon.">
      <Section name="Tones">
        <Example
          stack
          code={`<Callout tone="note"><Text size="body">Span-03 is in early access.</Text></Callout>
<Callout tone="warning"><Text size="body">Keys made before March stop working on June 1.</Text></Callout>
<Callout tone="error"><Text size="body">This endpoint was removed.</Text></Callout>
<Callout tone="success"><Text size="body">Streams reconnect by themselves.</Text></Callout>`}
        >
          <Stack gap={24}>
            <Callout tone="note">
              <Text size="body">Span-03 is in early access.</Text>
            </Callout>
            <Callout tone="warning">
              <Text size="body">Keys made before March stop working on June 1.</Text>
            </Callout>
            <Callout tone="error">
              <Text size="body">This endpoint was removed.</Text>
            </Callout>
            <Callout tone="success">
              <Text size="body">Streams reconnect by themselves.</Text>
            </Callout>
          </Stack>
        </Example>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[[<Code key="1" copy>tone</Code>, "note, warning, error, success", "Required"]]}
        />
      </Section>
      <Source name="callout" />
    </Doc>
  );
}
