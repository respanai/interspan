import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A label on a work item, in its own color.";
export const metadata = docMetadata("WorkTag", LEAD, "/pages/work-tag/");

export default function Page() {
  return <Doc path="/pages/work-tag/" name="WorkTag" lead={LEAD}>
    <Section name="Labels"><Example name="worktag/basic" /></Section>
    <Section name="Props"><Props
        of="WorkTag"
        rows={[
          ["label", "The label’s words."],
          ["tone", "The label’s color. Gray when left out."],
          ["color", "A color from your own data, as a hex value. It wins over the tone."],
          ["brand", "A provider’s logo in place of the square, for the agent at work on an item."],
        ]}
      /></Section>
    <Source name="work-board" />
  </Doc>;
}
