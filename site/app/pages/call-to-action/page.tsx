import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "The close of a page or a post: one line and one action.";

export const metadata = docMetadata("CallToAction", LEAD, "/pages/call-to-action/");

export default function Page() {
  return (
    <Doc path="/pages/call-to-action/" name="CallToAction" lead={LEAD}>
      <Section name="In prose">
        <Example name="calltoaction/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="CallToAction"
        rows={[
          ["text", "One line."],
          ["action", "What the button does."],
          ["href", "Where it goes."],
        ]}
      />
      </Section>
      <Source name="call-to-action" />
    </Doc>
  );
}
