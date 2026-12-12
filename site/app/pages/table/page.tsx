import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Rows on hairlines. Words start on the left, numbers end on the right.";

export const metadata = docMetadata("Table", LEAD, "/pages/table/");

export default function Page() {
  return (
    <Doc path="/pages/table/" name="Table" lead={LEAD}>
      <Section name="Example">
        <Example name="table/basic" />
      </Section>
      <Section name="No header">
        <Example name="table/no-header" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                columns
              </Code>,
              "name, align (end), tone (soft), narrow, nowrap",
              "Required",
            ],
            [
              <Code key="2" copy>
                rows
              </Code>,
              "One cell per column, in order.",
              "Required",
            ],
            [
              <Code key="3" copy>
                header
              </Code>,
              "false hides the column names. A screen reader still reads them.",
              "true",
            ],
          ]}
        />
      </Section>
      <Source name="table" />
    </Doc>
  );
}
