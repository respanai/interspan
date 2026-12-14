import { Code, Table } from "interspan/react";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A card over the page for one short task.";

export const metadata = docMetadata("Dialog", LEAD, "/pages/dialog/");

export default function Page() {
  return (
    <Doc path="/pages/dialog/" name="Dialog" lead={LEAD}>
      <Section name="Example">
        <Example name="dialog/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                open
              </Code>,
              "Whether it is open.",
              "Required",
            ],
            [
              <Code key="2" copy>
                onClose
              </Code>,
              "Runs on Escape, backdrop or close.",
              "Required",
            ],
            [
              <Code key="3" copy>
                title
              </Code>,
              "What the task is.",
              "Required",
            ],
          ]}
        />
      </Section>
      <Source name="dialog" />
    </Doc>
  );
}
