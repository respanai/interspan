import { Button, Row, Stack, Text } from "interspan/pages";
import { COMPONENTS, Section, Site } from "@/components/doc";
import { Index, Showcase } from "@/components/showcase";

export const metadata = {
  title: "Interspan",
  description:
    "Interspan, the Respan design system. Open source components for sites, docs and writing.",
};

export default function Page() {
  return (
    <Site path="/" nav={false}>
      <Stack gap={104}>
        <Stack gap={64}>
          <Stack gap={40} as="header">
            <Stack gap={24}>
              <Text as="h1" size="display">
                A design system for pages that last.
              </Text>
              <Text size="lead" tone="soft">
                Most libraries give you every option. Interspan gives you the right ones: one type scale, two button
                sizes, color only where it means something. Calm, precise and built to age well.
              </Text>
            </Stack>
            <Row gap={8} align="center">
              <Button size="large" variant="primary" href="/pages/">
                Read the docs
              </Button>
              <Button size="large" variant="secondary" href="#components">
                Browse components
              </Button>
            </Row>
          </Stack>
        </Stack>
        <Section name="Examples">
          <Showcase />
        </Section>
        <Section name="Components" id="components">
          <Index names={COMPONENTS} />
        </Section>
      </Stack>
    </Site>
  );
}
