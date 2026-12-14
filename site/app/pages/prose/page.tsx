import { Prose, Text } from "interspan/react";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Styles for plain HTML, from Markdown or a CMS.";

export const metadata = docMetadata("Prose", LEAD, "/pages/prose/");

export default function Page() {
  return (
    <Doc path="/pages/prose/" name="Prose" lead={LEAD}>
      <Section name="Example">
        <Example name="prose/basic" />
      </Section>
      <Source name="prose" />
    </Doc>
  );
}
