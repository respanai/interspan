import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "An empty screen with one clear next step.";
export const metadata = docMetadata("EmptyState", LEAD, "/pages/empty-state/");

export default function Page() {
  return <Doc path="/pages/empty-state/" name="EmptyState" lead={LEAD}>
    <Section name="First run"><Example name="emptystate/basic" /></Section>
    <Section name="Props"><Props
        of="EmptyState"
        rows={[
          ["title", "What is missing."],
          ["description", "What will be here, in a line."],
          ["action", "The one next step."],
          ["suggestions", "Ways to start, one to a line: a label, an optional description and onSelect. Only what works right now."],
          ["place", "page, row, card, frame: where it stands", "card"],
        ]}
      /></Section>
    <Source name="empty-state" />
  </Doc>;
}
