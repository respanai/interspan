import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="axis" copy>
                axis
              </Code>,
              "y scrolls up and down inside its container's height, x sideways",
              "Required",
            ],
            [
              <Code key="label" copy>
                label
              </Code>,
              "Names the region, so a screen reader and the keyboard can reach it",
              "Required",
            ],
          ]}
        />
      </Section>
      <Source name="scroll-area" />
    </Doc>
  );
}
