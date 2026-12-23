import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A drawing from Mermaid text, in the page’s own type and colors.";

export const metadata = docMetadata("Diagram", LEAD, "/pages/diagram/");

export default function Page() {
  return (
    <Doc path="/pages/diagram/" name="Diagram" lead={LEAD}>
      <Section name="Flow">
        <Example name="code/diagram" />
      </Section>
      <Section name="Sequence">
        <Example name="code/sequence" />
      </Section>
      <Section name="Set up">
        <Text size="body">
          Install <Code copy>mermaid</Code>. <Code>drawDiagram</Code>, from <Code>interspan/diagram</Code>, turns Mermaid text into a drawing on the server or when the site is built, so no script reaches the page.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="Diagram"
          rows={[
            ["diagram", "The drawing, from drawDiagram"],
            ["label", "What it shows, for a screen reader"],
          ]}
        />
      </Section>
      <Source name="diagram" />
    </Doc>
  );
}
