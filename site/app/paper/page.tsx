import { CodeBlock, Table, Text } from "@respan/paper";
import { Doc, Section } from "@/components/doc";

export const metadata = { title: "Paper" };

const USE = `import "@respan/paper/fonts.css";
import "@respan/paper/tokens.css";
import "@respan/paper/paper.css";
import { Button } from "@respan/paper";

<Button size="small" kind="primary" href="/demo">Book a demo</Button>`;

export default function Page() {
  return (
    <Doc path="/paper/" name="Paper" lead="The system behind Respan’s pages. Paper and ink, small type, square corners, one value for each thing.">
      <Section name="Principles">
        <Table
          columns={[{ name: "Rule", nowrap: true }, { name: "What it means" }]}
          rows={[
            ["One source", "Every size, space and color is a token. A page never writes its own value."],
            ["Components own their size", "A button comes in two heights. Nothing outside it can make a third."],
            ["Small type", "The largest size on a page is 2.6 times its body."],
            ["Space before size", "Hierarchy comes from place, space and gray before it comes from size."],
            ["Color means something", "Red failed. Orange warns. Green is good. Everything else is paper, ink and gray."],
            ["Square and flat", "One line weight. No radius, shadow or gradient."],
          ]}
        />
      </Section>
      <Section name="Use">
        <Text size="body">Load the fonts, the tokens and the component styles once. Then build pages from components only.</Text>
        <CodeBlock code={USE} />
      </Section>
      <Section name="This site">
        <Text size="body">
          Every page here is made from Paper components and nothing else. The build fails on a raw pixel, color or
          duration in a stylesheet, and on a class name or style in a page.
        </Text>
      </Section>
    </Doc>
  );
}
