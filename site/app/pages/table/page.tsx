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
      <Section name="People">
        <Example name="table/people" />
      </Section>
      <Section name="A page at a time">
        <Example name="table/paged" />
      </Section>
      <Section name="A column that stays">
        <Example name="table/pinned" />
      </Section>
      <Section name="Folded on a phone">
        <Example name="table/fold" />
      </Section>
      <Section name="Sorting">
        <Example name="table/sortable" />
      </Section>
      <Section name="No rows">
        <Example name="table/empty" />
      </Section>
      <Section name="Loading">
        <Example name="table/retry" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                columns
              </Code>,
              "name, align (end), tone (soft), narrow, wide (takes what is left), under (its own line on a phone, as wide as the table), nowrap, fold (under 640 it stands under the first column in small soft words, so the row fits), hint (a few words in a tooltip on the name), sortable",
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
              "first or last: the column that stays in view while a table too wide for the window swipes sideways. It is painted with the ground it sits on: the page background, a Dialog's, or --interspan-ground where a host page has a background of its own.",
              "None",
            ],
            [
              <Code key="6" copy>
                sort
              </Code>,
              "The column the rows are sorted by, from 0, and its direction (ascending, descending). A mark beside its name shows which way.",
              "None",
            ],
            [
              <Code key="7" copy>
                onSort
              </Code>,
              "Called with the sort a sortable column's name asks for: the other way on the sorted column, else ascending. The page sorts the rows.",
              "None",
            ],
            [
              <Code key="8" copy>
                state
              </Code>,
              "One line in place of the rows: kind empty or error, a message, and for an error a retry that shows Retry.",
              "None",
            ],
            [
              <Code key="9" copy>
                loading
              </Code>,
              "Rows are on their way. Rows in view go faint and keep their place; with none, the body stays blank at the state line's height.",
              "false",
            ],
          ]}
        />
      </Section>
      <Source name="table" />
    </Doc>
  );
}
