import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "Numbered sections for terms and policies.";

export const metadata = docMetadata("Clauses", LEAD, "/pages/clauses/");

export default function Page() {
  return (
    <Doc path="/pages/clauses/" name="Clauses" lead={LEAD}>
      <Section name="Clauses">
        <Example name="clauses/basic" />
      </Section>
      <Section name="Numbered paragraphs">
        <Example name="clauses/numbered" />
      </Section>
      <Section name="Props">
        <Props
        of="Clauses"
        rows={[
          ["items", "title, paragraphs, number, id"],
          ["items.number", "Shown as given: 1., 5.1. Without one, no number."],
          ["items.id", "The anchor.", "Slug of number and title"],
          ["numbered", "Numbers each paragraph under its clause: 5.1, 5.2."],
          ["size", "\"lead\" sets clause headings at lead size, for long documents.", "\"body\""],
          ["hang", "Numbers stand in the page’s margin, so the words line up with the text around them"],
        ]}
      />
      </Section>
      <Source name="clauses" />
    </Doc>
  );
}
