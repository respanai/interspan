import { Button, Cell, CodeBlock, Grid, Row, Stack, Text } from "interspan/pages";
import { site } from "interspan/pages/registry";
import { COMPONENTS, Section, Site } from "@/components/doc";
import { Index, Showcase } from "@/components/showcase";

export const metadata = {
  title: "Interspan",
  description:
    "An open source design system. Square, flat and typeset. Add a component with one command and own its source.",
};

export default function Page() {
  return (
    <Site path="/" nav={false}>
      <Stack gap={104}>
        <Stack gap={64}>
          <Grid>
            <Cell span={2}>
              <Stack gap={24} as="header">
                <Text as="h1" size="display">
                  Fewer choices. Better pages.
                </Text>
                <Text size="lead" tone="soft">
                  An open source design system for sites, docs and writing. Add a component with one command and own its
                  source.
                </Text>
              </Stack>
            </Cell>
            <Cell span={2} start={3}>
              <Stack gap={24}>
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
          <Showcase />
        </Stack>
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
