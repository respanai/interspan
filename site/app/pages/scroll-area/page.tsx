import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A region that scrolls on its own and fades where there is more.";

export const metadata = docMetadata("ScrollArea", LEAD, "/pages/scroll-area/");

export default function Page() {
  return (
    <Doc path="/pages/scroll-area/" name="ScrollArea" lead={LEAD}>
      <Section name="Example">
        <Example name="scrollarea/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="ScrollArea"
        rows={[
          ["axis", "y scrolls up and down inside its container’s height, x sideways"],
          ["label", "Names the region, so a screen reader and the keyboard can reach it"],
        ]}
      />
      </Section>
      <Source name="scroll-area" />
    </Doc>
  );
}
