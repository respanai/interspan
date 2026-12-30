import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "How far a body of work has come, part by part.";

export const metadata = docMetadata("Progress", LEAD, "/pages/progress/");

export default function Page() {
  return (
    <Doc path="/pages/progress/" name="Progress" lead={LEAD}>
      <Section name="Parts of a total">
        <Example name="progress/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="Progress"
        rows={[
          ["label", "What is measured"],
          ["parts", "name, value; in order, most done first"],
          ["total", "All the work; what no part counts is left bare"],
          ["rest", "The name of what is left: New, To review", "Not counted"],
          ["note", "A muted line beside the total: About 12 min left"],
        ]}
      />
      </Section>
      <Source name="progress" />
    </Doc>
  );
}
