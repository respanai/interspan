import { Accordion, Button, CodeBlock, Row, Stack, Text } from "interspan/pages";
import { site } from "interspan/pages/registry";
import { Section, Site } from "@/components/doc";

export const metadata = { title: "Overview" };

const QUESTIONS = [
  { name: "Is it free?", answer: "Yes. MIT license, for any project." },
  {
    name: "Does it work with shadcn?",
    answer: "Yes. Every component installs with the shadcn CLI from its own registry entry.",
  },
  { name: "Does it need Tailwind?", answer: "No. Each component ships plain CSS that reads the tokens." },
  { name: "Can I change the look?", answer: "Change the tokens. Every component reads them, in light and in dark." },
  { name: "Who makes it?", answer: "The design team at Respan." },
];

export default function Page() {
  return (
    <Site path="/pages/" nav>
      <Stack gap={64}>
        <Stack gap={40}>
          <Stack gap={24} as="header">
            <Text as="h1" size="display">
              Typeset components for sites, docs and writing.
            </Text>
            <Text size="lead" tone="soft">
              Interspan is the Respan design system. Each component is one file you copy into your project and own.
            </Text>
          </Stack>
          <Stack gap={24}>
            <Text size="body">
              Most libraries give you every option. Interspan gives you one. A button is 32 or 44 tall. A line is one
              hairline. A corner is square. What is left to decide is what the page says.
            </Text>
            <Text size="body">
              Every value comes from a token, and every page is measured on every build. Text sits on shared lines from
              the header to the footer, in light and in dark.
            </Text>
            <Text size="body">
              Nothing runs from a package. The CLI copies a component and its stylesheet into your repo, and from there
              it is your code.
            </Text>
          </Stack>
        </Stack>
        <Section name="Start">
          <CodeBlock code={`npx shadcn@latest add ${site}/r/button.json`} />
          <Row gap={8} align="center">
            <Button size="small" variant="primary" href="/pages/install/">
              Install
            </Button>
            <Button size="small" variant="secondary" href="/pages/button/">
              Components
            </Button>
          </Row>
        </Section>
        <Section name="The fine print">
          <Accordion items={QUESTIONS.map((q) => ({ name: q.name, content: <Text size="body">{q.answer}</Text> }))} />
        </Section>
      </Stack>
    </Site>
  );
}
