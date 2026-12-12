import { Button, Cell, CodeBlock, Grid, Link, Row, Stack, Text } from "interspan/pages";
import { site } from "interspan/pages/registry";
import { Section, Site } from "@/components/doc";
import { Showcase } from "@/components/showcase";

export const metadata = { title: "Overview" };

const TRAITS = [
  { name: "Opinionated", text: "Two sizes, one line, square corners. Decided for you." },
  { name: "Aligned", text: "Text shares its lines on every page. Checked on every build." },
  { name: "Yours", text: "One file and one stylesheet each, in your repo." },
];

export default function Page() {
  return (
    <Site path="/pages/" nav>
      <Stack gap={64}>
        <Stack gap={24} as="header">
          <Text as="h1" size="display">
            Interspan
          </Text>
          <Text size="lead" tone="soft">
            The{" "}
            <Link href="https://respan.ai" variant="inline">
              Respan
            </Link>{" "}
            design system. Small, opinionated components for sites, docs and writing. Install one and own its source.
          </Text>
        </Stack>
        <Grid>
          {TRAITS.map((t) => (
            <Cell key={t.name} span={1}>
              <Stack gap={8}>
                <Text as="h2" size="body">
                  {t.name}
                </Text>
                <Text size="body" tone="soft">
                  {t.text}
                </Text>
              </Stack>
            </Cell>
          ))}
        </Grid>
        <Showcase />
        <Section name="Install">
          <CodeBlock code={`npx shadcn@latest add ${site}/r/button.json`} />
          <Row gap={8} align="center">
            <Button size="small" variant="primary" href="/pages/install/">
              Install
            </Button>
            <Button size="small" variant="secondary" href="/craft/">
              Craft
            </Button>
          </Row>
        </Section>
      </Stack>
    </Site>
  );
}
