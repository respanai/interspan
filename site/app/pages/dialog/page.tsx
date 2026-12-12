import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Dialog" };

export default function Page() {
  return (
    <Doc
      path="/pages/dialog/"
      name="Dialog"
      lead="A card of paper over the page for one short task. Never full screen, no shadow."
    >
      <Section name="Dialog">
        <Example name="dialog/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                open
              </Code>,
              "The page owns this.",
              "Required",
            ],
            [
              <Code key="2" copy>
                onClose
              </Code>,
              "Called when it asks to close.",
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
