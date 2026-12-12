import { Button, Cell, CodeBlock, Figures, Grid, Row, Stack, Text } from "interspan/pages";
import { control } from "interspan/pages/tokens";
import { site } from "interspan/pages/registry";
import { COMPONENTS, Section, Site } from "@/components/doc";
import { Board, Index } from "@/components/showcase";

export const metadata = {
  title: "Respan Design",
  description:
    "An open source design system. Square, flat and typeset. Add a component with one command and own its source.",
};

export default function Page() {
  return (
    <Site path="/" nav={false}>
      <Stack gap={104}>
        <Grid>
          <Cell span={2}>
            <Stack gap={40} as="header">
              <Stack gap={24}>
                <Text as="h1" size="display">
                  Fewer choices. Better pages.
                </Text>
                <Text size="lead" tone="soft">
                  An open source design system. Add a component with one command and own its source.
                </Text>
              </Stack>
              <Row gap={8} align="center">
                <Button size="large" variant="primary" href="/pages/install/">
                  Get started
                </Button>
                <Button size="large" variant="secondary" href="/pages/button/">
                  Components
                </Button>
              </Row>
              <CodeBlock code={`npx shadcn@latest add ${site}/r/button.json`} />
            </Stack>
          </Cell>
        </Grid>
        <Board />
        <Figures
          items={[
            { value: String(COMPONENTS.length), name: "Components" },
            { value: "3", name: "Colors that mean something" },
            { value: String(Object.keys(control).length), name: "Button sizes" },
            { value: "0", name: "Values outside the tokens" },
          ]}
        />
        <Section name="Components">
          <Index names={COMPONENTS} />
        </Section>
        <Text size="label" tone="soft">
          Open source under the MIT license.
        </Text>
      </Stack>
    </Site>
  );
}
