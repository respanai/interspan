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
      <Section name="Status marks">
        <Example name="rows/marks" />
        <p>Give each <Code>status</Code> a <Code>mark</Code> where the list&apos;s groups or second lines say how each stands. A <Code>kind</Code> then says what each is, before its title.</p>
      </Section>
      <Section name="Limits">
        <Example name="rows/limits" />
      </Section>
      <Section name="People">
        <Example name="rows/people" />
        <Text size="body">
          A <Code>tag</Code> stands right after the name, for what to know of someone before writing to them.
        </Text>
      </Section>
      <Section name="Actions">
        <Example name="rows/actions" />
        <Text size="body">
          Give a row <Code>actions</Code> and they act on it without opening it, as Archive on a message. With a pointer
          they show over the row&apos;s end while it is pointed at or holds focus, so nothing moves. On touch a swipe toward
          the start shows them, and a swipe across most of the row does the first. An unread badge sits right after the
          title, and <Code>icon</Code> gives a row a mark of the page&apos;s own.
        </Text>
      </Section>
      <Section name="Menu and links">
        <Example name="rows/links" />
        <Text size="body">
          A row’s <Code>menu</Code> holds everything that can be done to it, behind a mark that shows with its actions. Its{" "}
          <Code>links</Code> are what belongs to it, on a line under its words, each a link of its own.
        </Text>
      </Section>
      <Section name="Across">
        <Example name="rows/across" />
        <Text size="body">
          For many rows to scan, as an inbox, add <Code>across</Code>. Each row is one line in columns, so names line up
          under names and times under times. The unread mark hangs before the title. A list under 560 wide folds each row in
          two.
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
            ["compact", "Shorten the second line to keep the status beside the title"],
            ["across", "Open: each row on one line, in columns, for many rows to scan"],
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
            ["status", "Choose and open: how it stands, a small tag before the title, with tone and label. With mark, a StatusMark’s name, it is that mark alone. color takes the place of the tone’s"],
            ["meter", "Choose and open: how much of a limit is used, from 0 to 1, as a percent and a bar at the end, with label and isOver"],
            ["by", "Choose and open: whose it is, with name and src, before the trail"],
            ["people", "Choose and open: who is in it, as faces alone in the place of by: label for what they have in common, and list with name, src and role (owner, editor or viewer), whose it is first"],
            ["badge", "Choose and open: a mark at the end, such as Unread, with tone and label"],
            ["avatar", "Choose and open: a person in place of a brand, with name, src, decoration, and preview: more on them, in a HoverCard over the picture and the title"],
            ["brand", "Choose and open: a BrandMark’s name, leading the row, such as the channel it came from"],
            ["kind", "Choose and open: what the row is, as a small mark before the title, with icon and label"],
            ["icon", "Choose and open: a mark of the page’s own in place of a brand"],
            ["actions", "Open: what acts on the row without opening it, each with label, icon and onSelect. The first is the one done most"],
            ["menu", "Open: everything that can be done to the row, behind a mark after its actions, as a Menu’s items"],
            ["links", "Open: what belongs to the row, on a line under its words, each with label, icon, isClosed, and href or onSelect"],
            ["topic", "Open, across: leads the description in ink, such as a subject"],
            ["note", "Open, across: a word in a column of its own before the trail. Hidden when the list folds"],
            ["expanded", "Open: whether the row’s own list is open under it"],
          ]}
        />
      </Section>
      <Source name="rows" />
    </Doc>
  );
}
