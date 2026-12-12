import { CodeBlock, Table, Text } from "interspan/pages";
import { Doc, Section } from "@/components/doc";

export const metadata = { title: "Paper" };

const USE = `npx shadcn@latest add https://design.respan.ai/r/button.json`;

export default function Page() {
  return (
    <Doc path="/pages/" name="Paper" lead="Paper and ink, small type, square corners, one value for each thing.">
      <Section name="Principles">
        <Table
          columns={[{ name: "Rule", nowrap: true }, { name: "What it means" }]}
          rows={[
            ["One source", "Every size, space and color is a token. A page never writes its own value."],
            ["Components own their size", "A button comes in two heights. Nothing outside it can make a third."],
            ["Small type", "The largest size on a page is 2.6 times its body."],
            ["Space before size", "Hierarchy comes from place, space and tone before it comes from size."],
            ["Color means something", "Red failed. Orange warns. Green is good. Everything else is paper and ink."],
            ["Square and flat", "One line weight. No radius, shadow or gradient."],
          ]}
        />
      </Section>
      <Section name="Use">
        <Text size="body">Paper is source you copy into your project. The Install page has the steps.</Text>
        <CodeBlock code={USE} />
      </Section>
    </Doc>
  );
}
