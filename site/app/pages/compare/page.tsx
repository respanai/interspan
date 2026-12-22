import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "The right way beside the wrong way.";

export const metadata = docMetadata("Compare", LEAD, "/pages/compare/");

export default function Page() {
  return (
    <Doc path="/pages/compare/" name="Compare" lead={LEAD}>
      <Section name="Example">
        <Example name="compare/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="do" copy>
                do
              </Code>,
              "The right way, live",
              "Required",
            ],
            [
              <Code key="dont" copy>
                dont
              </Code>,
              "The wrong way, live",
              "Required",
            ],
          ]}
        />
      </Section>
      <Source name="compare" />
    </Doc>
  );
}
