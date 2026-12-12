import { Button, Callout, Code, Row, Stack, Table, Text, Theme, type ColorName } from "@respan/paper";
import { color, colorDark } from "@respan/paper/tokens";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Theme" };

const names = Object.keys(color) as ColorName[];

export default function Page() {
  return (
    <Doc path="/paper/theme/" name="Theme" lead="Light is the default. Dark is for gateway and platform pages. A theme changes the colors and nothing else.">
      <Section name="Dark">
        <Example
          stack
          code={`<Theme name="dark">
  <Text size="heading">One API for every model</Text>
  <Text size="body" tone="soft">Route, retry and log every request.</Text>
  <Button size="small" variant="primary">Get API key</Button>
</Theme>`}
        >
          <Theme name="dark">
            <Stack gap={24}>
              <Stack gap={16}>
                <Text size="heading">One API for every model</Text>
                <Text size="body" tone="soft">
                  Route, retry and log every request.
                </Text>
              </Stack>
              <Row gap={8} align="center">
                <Button size="small" variant="primary">
                  Get API key
                </Button>
                <Button size="small" variant="secondary">
                  Read the docs
                </Button>
              </Row>
              <Callout tone="warning">
                <Text size="body">Keys made before March stop working on June 1.</Text>
              </Callout>
            </Stack>
          </Theme>
        </Example>
        <Text size="body">
          A whole page takes a theme with <Code copy>theme</Code> on Page. A part of a page takes one with Theme.
        </Text>
      </Section>
      <Section name="Which one">
        <Table
          columns={[{ name: "Theme", nowrap: true }, { name: "For" }]}
          rows={[
            ["light", "Research, models, company, blog posts on research"],
            ["dark", "Gateway, platform, engineering posts"],
          ]}
        />
      </Section>
      <Section name="Values">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Light", tone: "soft", nowrap: true }, { name: "Dark", tone: "soft", nowrap: true }]}
          rows={names.map((n) => [
            <Code key={n} copy={`var(--paper-color-${n})`}>{n}</Code>,
            <Code key="l" copy>{color[n].value}</Code>,
            <Code key="d" copy>{colorDark[n].value}</Code>,
          ])}
        />
      </Section>
      <Source name="theme" />
    </Doc>
  );
}
