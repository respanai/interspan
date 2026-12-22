import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Holds the composer at the foot of a thread, over a hairline.";
export const metadata = docMetadata("PromptBar", LEAD, "/pages/prompt-bar/");

export default function Page() {
  return <Doc path="/pages/prompt-bar/" name="PromptBar" lead={LEAD}>
    <Section name="Composer"><Example name="promptbar/basic" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="children">children</Code>, "The composer, usually a PromptBox."],
      [<Code key="sticky">sticky</Code>, "Holds it at the foot of the scrolling thread."],
      [<Code key="attachments">attachments</Code>, "Files over the composer."],
      [<Code key="actions">actions</Code>, "Controls under the composer."],
      [<Code key="hint">hint</Code>, "Keys, hidden on touch."],
    ]} /></Section>
    <Source name="prompt-bar" />
  </Doc>;
}
