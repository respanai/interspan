import { Button, Row, Stack, Text } from "interspan/pages";
import { COMPONENTS, Section, Site } from "@/components/doc";
import { Index, Showcase } from "@/components/showcase";
import { ldJson, NAME, pageMetadata, REPO, SITE } from "@/components/meta";
import { current } from "@/changelog";

export const metadata = pageMetadata({
  title: "Interspan · Open source React design system",
  description:
    "Interspan is Respan's open source design system. React components, design tokens and an agent skill, installed with npm i interspan and one stylesheet. MIT license.",
  path: "/",
});

const DATA = {
  "@graph": [
    {
      "@type": "WebSite",
      name: NAME,
      url: `${SITE}/`,
      publisher: { "@type": "Organization", name: "Respan", url: "https://respan.ai" },
    },
    {
      "@type": "SoftwareSourceCode",
      name: NAME,
      description: "Open source React design system for pages and docs.",
      url: `${SITE}/`,
      codeRepository: REPO,
      programmingLanguage: ["TypeScript", "CSS"],
      runtimePlatform: "React",
      license: "https://opensource.org/licenses/MIT",
      version: current,
      author: { "@type": "Organization", name: "Respan", url: "https://respan.ai" },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(DATA) }} />
      <Site path="/" nav={false}>
        <Stack gap={104}>
          <Stack gap={64}>
            <Stack gap={40} as="header">
              <Stack gap={24}>
                <Text as="h1" size="display">
                  A design system for pages that last.
                </Text>
                <Text size="lead" tone="soft">
                  One type scale. Two button sizes. Color only where it means something. Every value a token, every page
                  measured on each build.
                </Text>
              </Stack>
              <Row gap={8} align="center">
                <Button size="large" variant="primary" href="/pages/">
                  Docs
                </Button>
                <Button size="large" variant="secondary" href="/pages/components/">
                  Components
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
    </>
  );
}
