import { Cell, Code, Grid, Row, Separator, Stack, Table, Text } from "@respan/paper";
import { Column, Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Layout" };

export default function Page() {
  return (
    <Doc path="/paper/layout/" name="Layout" lead="Four columns at every width. Stack and Row put the space between things, so nothing carries a margin of its own.">
      <Section name="Grid">
        <Example
          stack
          code={`<Grid>
  <Cell span={1}>1</Cell>
  <Cell span={2}>2 to 3</Cell>
  <Cell span={1}>4</Cell>
  <Cell span={2} start={2}>2 to 3</Cell>
</Grid>`}
        >
          <Grid>
            <Cell span={1}>
              <Column>
                <Text size="label">1</Text>
              </Column>
            </Cell>
            <Cell span={2}>
              <Column>
                <Text size="label">2 to 3</Text>
              </Column>
            </Cell>
            <Cell span={1}>
              <Column>
                <Text size="label">4</Text>
              </Column>
            </Cell>
            <Cell span={2} start={2}>
              <Column>
                <Text size="label">2 to 3</Text>
              </Column>
            </Cell>
          </Grid>
        </Example>
        <Text size="body">A document sits on columns 2 to 3. Under 1100 wide every cell takes the full row.</Text>
      </Section>
      <Section name="Stack and Row">
        <Example
          stack
          code={`<Stack gap={16}>
  <Text size="heading">Span-03</Text>
  <Text size="body" tone="soft">Real-time perception with memory.</Text>
  <Row gap={8} align="center">…</Row>
</Stack>`}
        >
          <Stack gap={16}>
            <Text size="heading">Span-03</Text>
            <Text size="body" tone="soft">
              Real-time perception with memory.
            </Text>
            <Row gap={8} align="center">
              <Column>
                <Text size="label">Row</Text>
              </Column>
              <Column>
                <Text size="label">Row</Text>
              </Column>
            </Row>
          </Stack>
        </Example>
        <Text size="body">
          <Code copy>gap</Code> takes a step of the space scale and nothing else. Text is trimmed to its letters, so a gap of 16 is 16 from capital to baseline.
        </Text>
      </Section>
      <Section name="Separator">
        <Example stack code={`<Separator />`}>
          <Separator />
        </Example>
        <Text size="body">A hairline. Use it where the structure needs one, never to decorate.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Component", nowrap: true }, { name: "Prop", nowrap: true }, { name: "Values" }]}
          rows={[
            [<Code key="1" copy>Stack</Code>, "gap", "4, 8, 16, 24, 40, 64, 104, 168"],
            [<Code key="2" copy>Row</Code>, "gap, align, spread", "align: center, baseline, start"],
            [<Code key="3" copy>Cell</Code>, "span, start", "1 to 4"],
            [<Code key="4" copy>Section</Code>, "id", "Parts of a page, one section gap apart."],
          ]}
        />
      </Section>
      <Source name="layout" />
    </Doc>
  );
}
