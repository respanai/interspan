import { Accordion, Button, CodeBlock, Row, Table, Text } from "interspan/pages";
import { control, font, fontWeight, radius, size } from "interspan/pages/tokens";
import { site } from "interspan/pages/registry";
import { Doc, Section } from "@/components/doc";
import { pageMetadata } from "@/components/meta";

const LEAD = "React components and tokens. Each one is a file you copy into your project.";

export const metadata = pageMetadata({
  title: "Overview · Interspan design system",
  description:
    "React components and design tokens you copy into your project with npx interspan add. Plain CSS, light and dark, MIT license.",
  path: "/pages/",
});

const QUESTIONS = [
  { name: "Is it free?", answer: "Yes. MIT license." },
  { name: "Does it need another library?", answer: "No. The command copies the source into your project. Each component is one file and one stylesheet." },
  { name: "Does it need Tailwind?", answer: "No. Plain CSS on tokens." },
  { name: "Can I change the look?", answer: "Change the tokens. Every component follows." },
  { name: "Who makes it?", answer: "Respan." },
];

/** Every type size but code, as the Type page lists them. */
const TYPE_SIZES = Object.keys(font).length - 1;

const FACTS: [string, string][] = [
  ["Type", `${TYPE_SIZES} sizes, ${Object.keys(fontWeight).length} weights`],
  ["Buttons", `${control.small.height} and ${control.large.height}`],
  ["Corners", `${radius.value}`],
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
        <CodeBlock code="npx interspan add button" />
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
