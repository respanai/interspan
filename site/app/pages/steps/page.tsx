import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "Steps to follow in order.";

export const metadata = docMetadata("Steps", LEAD, "/pages/steps/");

export default function Page() {
  return (
    <Doc path="/pages/steps/" name="Steps" lead={LEAD}>
      <Section name="Steps">
        <Example name="steps/basic" />
      </Section>
      <Section name="Done">
        <Example name="steps/done" />
      </Section>
      <Section name="Props">
        <Props
        of="Steps"
        rows={[
          ["items", "title, content, and done once the reader has done it"],
          ["as", "The level the titles are read out at: h2, h3", "h3"],
          ["hang", "Numbers stand in the page’s margin, so the words line up with the text around them"],
        ]}
      />
      </Section>
      <Source name="steps" />
    </Doc>
  );
}
