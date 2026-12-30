import { Accordion, Button, CodeBlock, Row, Table, Text } from "interspan/pages";
import { control, font, fontWeight, radius, size } from "interspan/pages/tokens";
import { site } from "interspan/pages/registry";
import { Doc, Section } from "@/components/doc";
import { pageMetadata } from "@/components/meta";
import { PACKAGES } from "@/components/packages";

const LEAD = "React and SolidJS components and tokens. One install, one stylesheet.";

export const metadata = pageMetadata({
  title: "Overview - Interspan design system",
  description:
    "React and SolidJS components and design tokens. One install and one stylesheet, no setup. Plain CSS, light and dark, MIT license.",
  path: "/pages/",
  markdown: true,
});

const QUESTIONS = [
  { name: "Is it free?", answer: "Yes. MIT license." },
  { name: "Does it need another library?", answer: "No. React and one stylesheet. Charts too: nothing underneath." },
  { name: "Does it need Tailwind?", answer: "No. Plain CSS on tokens." },
  { name: "Can I change the look?", answer: "Change the tokens. Every component follows." },
  { name: "Who makes it?", answer: "Respan." },
];

/** Every type size but code, as the Type page lists them. */
const TYPE_SIZES = Object.keys(font).length - 1;

const FACTS: [string, string][] = [
  ["Type", `${TYPE_SIZES} sizes, ${Object.keys(fontWeight).length} weights`],
  ["Buttons", `${control.small.height} and ${control.large.height}`],
  ["Corners", `${radius.value}, or round by choice`],
  ["Lines", `${size.line.value} hairline`],
  ["Modes", "Light, dark"],
  ["Runtime", "None"],
];

export default function Page() {
  return (
    <Doc path="/pages/" name="Overview" lead={LEAD}>
      <Section name="System">
        <Table columns={[{ name: "Part", nowrap: true }, { name: "Value" }]} rows={FACTS} />
      </Section>
      <Section name="Start">
        <CodeBlock code={PACKAGES.react.install} />
        <Row gap={8} align="center">
          <Button size="small" variant="primary" href="/pages/install/">
            Install
          </Button>
          <Button size="small" variant="secondary" href="/pages/components/">
            Components
          </Button>
        </Row>
      </Section>
      <Section name="Questions">
        <Accordion items={QUESTIONS.map((q) => ({ name: q.name, content: <Text size="body">{q.answer}</Text> }))} />
      </Section>
    </Doc>
  );
}
