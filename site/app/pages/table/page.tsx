import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Rows and columns of words and numbers.";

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
      <Section name="A page at a time">
        <Example name="table/paged" />
      </Section>
      <Section name="A column that stays">
        <Example name="table/pinned" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "secondary", narrow: true }]}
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
            [
              <Code key="4" copy>
                paging
              </Code>,
              "A long table a page at a time: range (\"1–50 of 1,204\"), onNewer, onOlder. Leave a step out where it can't apply; it keeps its room.",
              "None",
            ],
            [
              <Code key="5" copy>
                pin
              </Code>,
              "first or last: the column that stays in view while a table too wide for the window swipes sideways.",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="table" />
    </Doc>
  );
}
