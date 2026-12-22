import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Turns the whole site light or dark, and remembers the choice.";
export const metadata = docMetadata("ModeSwitch", LEAD, "/pages/mode-switch/");

export default function Page() {
  return <Doc path="/pages/mode-switch/" name="ModeSwitch" lead={LEAD}>
    <Section name="Light and dark"><Example name="modeswitch/basic" /></Section>
    <Source name="mode" />
  </Doc>;
}
