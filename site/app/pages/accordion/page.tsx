import { Accordion, Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Questions that open to show their answers.";

export const metadata = docMetadata("Accordion", LEAD, "/pages/accordion/");

export default function Page() {
  return (
    <Doc path="/pages/accordion/" name="Accordion" lead={LEAD}>
      <Section name="Example">
        <Example name="accordion/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                items
              </Code>,
              "A name and its content for each.",
              "Required",
            ],
          ]}
        />
      </Section>
      <Source name="accordion" />
    </Doc>
  );
}
