import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Words someone said, and who said them.";

export const metadata = docMetadata("Quote", LEAD, "/pages/quote/");

export default function Page() {
  return (
    <Doc path="/pages/quote/" name="Quote" lead={LEAD}>
      <Section name="Example">
        <Example name="quote/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="Quote"
        rows={[
          ["by", "Name and company."],
          ["children", "The words, without quote marks."],
        ]}
      />
      </Section>
      <Source name="quote" />
    </Doc>
  );
}
