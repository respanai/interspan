import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A list of things, one per line: links to open, or rows to choose from beside their detail.";

export const metadata = docMetadata("Rows", LEAD, "/pages/rows/");

export default function Page() {
  return (
    <Doc path="/pages/rows/" name="Rows" lead={LEAD}>
      <Section name="Links">
        <Example name="rows/basic" />
      </Section>
      <Section name="Choose">
        <Example name="rows/choose" />
        <Text size="body">
          Give <Code>value</Code> and <Code>onChange</Code> instead of links, and the rows are chosen in place, as a list
          beside the chosen one’s detail. Up, Down, Home and End move the choice, and the chosen row stays in view.
        </Text>
      </Section>
      <Section name="Open">
        <Example name="rows/open" />
        <Text size="body">
          Give each item an <Code>onOpen</Code> and the list a <Code>label</Code>, and every row is a button that opens
          something in place, such as a dialog. It has the same second line, count and badge, and nothing stays chosen. A{" "}
          <Code>status</Code> leads each name with a small tag, so how it stands is read together with what it is.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="Rows"
          rows={[
            ["items", "The rows, in order"],
            ["label", "What the list is, read out. Needed when rows are chosen or open something"],
            ["value, onChange", "The href of the chosen row, and what runs when another is chosen. The rows are then a list to pick from"],
            ["onValueChange", "The older name of onChange"],
            ["current", "The id of the row whose panel or dialog is open"],
          ]}
        />
        <Text size="body">Each item takes:</Text>
        <Shape
          name="Item"
          rows={[
            ["href", "Where the line goes", "Required"],
            ["id, onOpen", "In place of href, a row that opens something in place"],
            ["title", "What it is", "Required"],
            ["lead", "A date or a number, before the title"],
            ["trail", "A category or a place at the end; a count when choosing"],
            ["description", "Choose and open: a second line under the title"],
            ["status", "Choose and open: how it stands, a small tag before the title, with tone and label"],
            ["badge", "Choose and open: a mark at the end, such as Unread, with tone and label"],
            ["brand", "Choose and open: a BrandMark’s name, leading the row, such as the channel it came from"],
          ]}
        />
      </Section>
      <Source name="rows" />
    </Doc>
  );
}
