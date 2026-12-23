import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "The right way beside the wrong way.";

export const metadata = docMetadata("Compare", LEAD, "/pages/compare/");

export default function Page() {
  return (
    <Doc path="/pages/compare/" name="Compare" lead={LEAD}>
      <Section name="Example">
        <Example name="compare/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="Compare"
        rows={[
          ["do", "The right way, live"],
          ["dont", "The wrong way, live"],
        ]}
      />
      </Section>
      <Source name="compare" />
    </Doc>
  );
}
