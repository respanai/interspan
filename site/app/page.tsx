import { Button, Row, Stack, Text } from "interspan/pages";
import { Site } from "@/components/doc";
import { CHARTS, COMPONENTS } from "@/components/nav";
import { Wall } from "@/components/wall";
import measured from "@/measure.json";
import { ldJson, NAME, pageMetadata, REPO, SITE } from "@/components/meta";
import { current } from "@/changelog";

export const metadata = pageMetadata({
  title: "Interspan · Open source design system for React and SolidJS",
  description:
    "Interspan is Respan's open source design system. React and SolidJS components, design tokens and an agent skill, installed with npm and one stylesheet. MIT license.",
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
      description: "Open source design system for React and SolidJS, for pages and docs.",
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

const PROOF = `${COMPONENTS.length + CHARTS.length} components · ${measured.measures.toLocaleString("en-US")} checks on every build · MIT license`;

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(DATA) }} />
      <Site path="/" nav={false}>
        <Stack gap={64}>
            <Stack gap={40} as="header">
              <Stack gap={24}>
                <Text as="h1" size="display">
                  The design system for React and SolidJS.
                </Text>
                <Text size="lead" tone="secondary">
                  Open source components, charts and page layouts that work together.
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
                <Text size="small" tone="secondary">
                  {PROOF}
                </Text>
              </Stack>
            </Stack>
            <Wall cut />
        </Stack>
      </Site>
    </>
  );
}
