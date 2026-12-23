import { Code, Table, Text } from "interspan/pages";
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
      <Section name="Logos">
        <Example name="table/logos" />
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
      <Section name="Chosen rows">
        <Example name="table/select" />
      </Section>
      <Section name="Rows that open">
        <Text>Right click a row, or hold it on a phone, for its menu. The page or panel opens from anywhere on the row.</Text>
        <Example name="table/open" />
      </Section>
      <Section name="Rows that unfold">
        <Example name="table/unfold" />
      </Section>
      <Section name="Groups">
        <Example name="table/groups" />
      </Section>
      <Section name="Columns">
        <Text>Drag a column’s edge to size it. A double press gives it its own width back.</Text>
        <Example name="table/columns" />
      </Section>
      <Section name="In a fixed height">
        <Example name="table/fill" />
      </Section>
      <Section name="Roomy rows">
        <Example name="table/roomy" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                columns
              </Code>,
              "name, align (end), tone (soft), narrow, wide (takes what is left), under (its own line on a phone, as wide as the table), nowrap, fold (on a phone, and in a table of six columns or more under 720, it stands under the first column in small soft words, so the row fits; named puts the column’s name before it, as Created Oct 23), hint (a few words in a tooltip on the name), sortable (descending asks for the highest first), hidden (left out, its cells still given), width (what onResize gave)",
              "Required",
            ],
            [
              <Code key="2" copy>
                rows
              </Code>,
              "One cell per column, in order. A row that does more is { id, cells } with href or onOpen (the page or panel it opens), menu (its right-click menu), rows or detail (what it unfolds to, with open and onOpenChange to hold that yourself), current (its panel is open) and label (read out, when the first cell is not plain words). { heading, trail } names the rows after it.",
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
              "A long table a page at a time: range (\"1–50 of 1,204\"), onNewer and onOlder, or onPrevious and onNext for rows in another order than time. Leave a step out where it can't apply; it keeps its room. size (value, options, onChange) picks how many rows a page holds.",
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
              "Called with the sort a sortable column's name asks for: the other way on the sorted column, else ascending, or descending where the column says so. The page sorts the rows.",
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
            [
              <Code key="10" copy>
                selection
              </Code>,
              "Boxes at the start of the rows, and one over them for all: selected (ids) and onChange. Rows inside a row have none.",
              "None",
            ],
            [
              <Code key="11" copy>
                footer
              </Code>,
              "The totals under the rows, one cell per column.",
              "None",
            ],
            [
              <Code key="12" copy>
                onResize
              </Code>,
              "Every column’s edge can be dragged, but the wide one’s (else the first’s), which takes what is left. Called with the column and its width, or no width when a double press or Enter gives it its own back.",
              "None",
            ],
            [
              <Code key="13" copy>
                fill
              </Code>,
              "As tall as the room it is given and no taller. The rows scroll under the column names and over the totals.",
              "false",
            ],
            [
              <Code key="roomy" copy>
                roomy
              </Code>,
              "Rows of 52, and of 72 where the first cell holds a second line under its name.",
              "false",
            ],
          ]}
        />
      </Section>
      <Source name="table" />
    </Doc>
  );
}
