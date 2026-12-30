import { Link, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Every word on a page. The size sets its weight, line height and letter spacing.";

export const metadata = docMetadata("Text", LEAD, "/pages/text/");

export default function Page() {
  return (
    <Doc path="/pages/text/" name="Text" lead={LEAD}>
      <Section name="Sizes">
        <Example name="text/sizes" />
      </Section>
      <Section name="Tones">
        <Example name="text/tones" />
      </Section>
      <Section name="Props">
        <Props
          of="Text"
          rows={[
            ["size", "display, title, heading, lead, reading, body, small, label, overline", "body"],
            ["as", "p, h1, h2, h3, span, div: the element, whatever the size", "p"],
            ["tone", "primary, secondary, tertiary, quaternary, error, warning, success", "primary"],
            ["id", "For a link to it"],
            ["ref", "The element"],
            ["children", "The words"],
          ]}
        />
        <Text size="body">
          Sizes and tones are on <Link href="/pages/type/" variant="inline">Type</Link>.
        </Text>
      </Section>
      <Source name="text" />
    </Doc>
  );
}
