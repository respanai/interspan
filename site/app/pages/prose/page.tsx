import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Styles for plain HTML, from Markdown or a CMS.";

export const metadata = docMetadata("Prose", LEAD, "/pages/prose/");

export default function Page() {
  return (
    <Doc path="/pages/prose/" name="Prose" lead={LEAD}>
      <Section name="Example">
        <Example name="prose/basic" />
      </Section>
      <Section name="Props">
        <Props of="Prose" rows={[["children", "The HTML: headings, paragraphs, lists, quotes, code, tables and pictures"]]} />
      </Section>
      <Source name="prose" />
    </Doc>
  );
}
