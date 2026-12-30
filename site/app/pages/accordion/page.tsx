import { Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Questions that open to show their answers.";

export const metadata = docMetadata("Accordion", LEAD, "/pages/accordion/");

export default function Page() {
  return (
    <Doc path="/pages/accordion/" name="Accordion" lead={LEAD}>
      <Section name="Example">
        <Example name="accordion/basic" />
      </Section>
      <Section name="Compact">
        <Example name="accordion/compact" />
      </Section>
      <Section name="Opened by the page">
        <Text size="body">
          Give an item open and onOpenChange to hold it yourself. An id keeps it open while its name changes. A figure or
          a button stands at its end, and works on its own.
        </Text>
        <Example name="accordion/controlled" />
      </Section>
      <Section name="Props">
        <Props
        of="Accordion"
        rows={[
          ["items", "What it holds, in order."],
          ["variant", "rows: questions on hairlines, as in a FAQ. compact: small lines with an arrow, for what most readers skip.", "rows"],
        ]}
      />
        <Text size="body">Each item takes:</Text>
        <Shape
          name="Item"
          rows={[
            ["name", "What the line says.", "Required"],
            ["content", "What it opens to.", "Required"],
            ["id", "Keeps the item apart from the others. Needed when its name changes, such as one with a count.", "Its name"],
            ["end", "A figure, a badge or a button at the end of the line."],
            ["open, onOpenChange", "Whether it is open, and what runs when the reader opens or closes it. Left out, the item keeps its own state."],
            ["defaultOpen", "Whether it starts open, when it keeps its own state.", "false"],
            ["disabled", "Keeps it as it is, open or closed.", "false"],
          ]}
        />
      </Section>
      <Source name="accordion" />
    </Doc>
  );
}
