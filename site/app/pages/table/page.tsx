import { Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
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
        <Props
        of="Table"
        rows={[
          ["columns", "A Column each, in order"],
          ["rows", "A Row each: a list of cells, one per column, or a row that does more. { heading, trail } names the rows after it"],
          ["header", "false hides the column names. A screen reader still reads them.", "true"],
          ["paging", "A long table a page at a time: range (\"1–50 of 1,204\"), onNewer and onOlder, or onPrevious and onNext for rows in another order than time. Leave a step out where it can’t apply; it keeps its room. size (value, options, onChange) picks how many rows a page holds."],
          ["pin", "first or last: the column that stays in view while a table too wide for the window swipes sideways. It is painted with the ground it sits on: the page background, a Dialog’s, or --interspan-ground where a host page has a background of its own."],
          ["sort", "The column the rows are sorted by, from 0, and its direction (ascending, descending). A mark beside its name shows which way."],
          ["onSort", "Called with the sort a sortable column’s name asks for: the other way on the sorted column, else ascending, or descending where the column says so. The page sorts the rows."],
          ["state", "One line in place of the rows: kind empty or error, a message, and for an error a retry that shows Retry."],
          ["loading", "Rows are on their way. Rows in view go faint and keep their place; with none, the body stays blank at the state line’s height."],
          ["selection", "Boxes at the start of the rows, and one over them for all: selected (ids) and onChange. Rows inside a row have none."],
          ["footer", "The totals under the rows, one cell per column."],
          ["onResize", "Every column’s edge can be dragged, but the wide one’s (else the first’s), which takes what is left. Called with the column and its width, or no width when a double press or Enter gives it its own back."],
          ["fill", "As tall as the room it is given and no taller. The rows scroll under the column names and over the totals."],
          ["roomy", "Rows 52 px high, and 72 px where the first cell holds a second line under its name."],
          ["caption", "What the table holds, shown over it"],
          ["label", "What the table holds, read out. Give it when there is no caption."],
        ]}
      />
      </Section>
      <Section name="A column">
        <Shape
          name="Column"
          rows={[
            ["name", "Shown over the column. Empty for a column of actions, read out as Actions", "Required"],
            ["hideName", "Read out but not shown, over buttons or marks that say what they are. With an icon, the icon stands for it, and its tooltip says the name", "false"],
            ["icon", "A mark before the name: the person or the agent whose column it is"],
            ["align", "start, end. end lines up the digits of numbers", "start"],
            ["tone", "primary, secondary", "primary"],
            ["narrow", "As wide as what it holds", "false"],
            ["wide", "Takes what the others leave", "false"],
            ["nowrap", "Its words stay on one line", "false"],
            ["under", "On a phone, a line of its own under the row, as wide as the table", "false"],
            ["fold", "On a phone, in small soft words under the first column. With six columns or more, wherever the table is under 720 px. named puts the column’s name before it, as Created Oct 23. hidden leaves it out there, for a fact the row opens to", "false"],
            ["hint", "A few words on what it holds, in a tooltip on its name"],
            ["sortable", "Its name sorts the rows. descending asks for the highest first", "false"],
            ["hidden", "Left out of the table. The rows still give its cell", "false"],
            ["width", "How wide the reader made it, in px, as onResize gave it"],
          ]}
        />
      </Section>
      <Section name="A row">
        <Shape
          name="Row"
          rows={[
            ["id", "Keeps the row apart from the others", "Required"],
            ["cells", "One per column, in order", "Required"],
            ["href, onOpen", "The page or the panel it opens. One of the two"],
            ["current", "Its panel is open", "false"],
            ["menu", "What a right click, a long press or Shift F10 offers"],
            ["rows, detail", "What it unfolds to: more rows, or anything else. One of the two"],
            ["open, onOpenChange", "Unfolded or not, when the page holds it"],
            ["label", "What the row is, read out", "The first cell’s words"],
          ]}
        />
      </Section>
      <Source name="table" />
    </Doc>
  );
}
