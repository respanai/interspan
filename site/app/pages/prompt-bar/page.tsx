import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Holds the composer at the foot of a thread, over a hairline.";
export const metadata = docMetadata("PromptBar", LEAD, "/pages/prompt-bar/");

export default function Page() {
  return <Doc path="/pages/prompt-bar/" name="PromptBar" lead={LEAD}>
    <Section name="Composer"><Example name="promptbar/basic" /></Section>
    <Section name="Props"><Props
        of="PromptBar"
        rows={[
          ["children", "The composer, usually a PromptBox."],
          ["sticky", "Holds it at the foot of the scrolling thread."],
          ["attachments", "Files over the composer."],
          ["actions", "Controls under the composer."],
          ["hint", "Keys, hidden on touch."],
        ]}
      /></Section>
    <Source name="prompt-bar" />
  </Doc>;
}
