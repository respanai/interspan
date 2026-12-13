import { Button, Row, Stack, Text } from "interspan/pages";
import { Section, Site } from "@/components/doc";
import { Index } from "@/components/index-list";
import { CHARTS, COMPONENT_GROUPS, COMPONENTS } from "@/components/nav";
import { Wall } from "@/components/wall";
import measured from "@/measure.json";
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

const GROUPS = [
  ...COMPONENT_GROUPS.map((g) => ({ name: g.name, names: g.items.map((i) => i.name) })),
  { name: "Charts", names: CHARTS },
];
const PROOF = `${COMPONENTS.length + CHARTS.length} components · ${measured.measures.toLocaleString("en-US")} checks on every build · MIT license`;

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
                  Every design decision, already made.
                </Text>
                <Text size="lead" tone="soft">
                  Open source React components and charts with one way to do each thing, so what you build looks
                  designed from the first screen.
                </Text>
              </Stack>
              <Stack gap={16}>
                <Row gap={8} align="center">
                  <Button size="large" variant="bracket" href="/pages/install/">
                    Get started
                  </Button>
                  <Button size="large" variant="secondary" href="/pages/components/">
                    View components
                  </Button>
                </Row>
                <Text size="small" tone="soft">
                  {PROOF}
                </Text>
              </Stack>
            </Stack>
            <Wall />
          </Stack>
          <Section name="Components" id="components">
            <Index groups={GROUPS} />
          </Section>
        </Stack>
      </Site>
    </>
  );
}
