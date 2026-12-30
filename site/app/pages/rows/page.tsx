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
          something in place, such as a dialog. It has the same second line, count and badge, and nothing stays chosen.
        </Text>
      </Section>
      <Section name="People">
        <Example name="rows/people" />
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
            ["badge", "Choose and open: a state at the end, with tone and label"],
            ["avatar", "Choose and open: a person in place of a brand, with name, src, decoration, and preview: more on them, in a HoverCard over the picture and the title"],
            ["brand", "Choose and open: a BrandMark’s name, leading the row, such as the channel it came from"],
          ]}
        />
      </Section>
      <Source name="rows" />
    </Doc>
  );
}
