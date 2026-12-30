import { Code, Link, Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props, Shape } from "@/components/props";

const LEAD = "Issues as a grouped list or a board. Drag a card to move it, or use its menu.";
export const metadata = docMetadata("WorkBoard", LEAD, "/pages/work-board/");

export default function Page() {
  return <Doc path="/pages/work-board/" name="WorkBoard" lead={LEAD} wide>
    <Section name="Issues"><Example name="workboard/basic" /></Section>
    <Section name="Navigation">
      <Text>Focus an issue. Use Up and Down or K and J to step between issues. Home and End jump to the first and last issue. On the board use Left and Right to change columns. Press Enter to open the issue.</Text>
      <Text>The board scrolls horizontally. The surrounding page or panel handles vertical scrolling.</Text>
    </Section>
    <Section name="Data and actions">
        <Props
          of="WorkBoard"
          rows={[
            ["label", "Names the board for a screen reader"],
            ["view", "list, board"],
            ["groups", "The groups, in order. See A group"],
            ["selected", "The id of the chosen item"],
            ["onOpen", "Opens an item, by id"],
            ["onCreate", "Adds a button to each group. Gets the group’s id."],
            ["onMove", "Lets items move. Gets the item’s id and the group it went to."],
            ["disabled", "Nothing can be opened or moved"],
          ]}
        />
        <Part name="A group">
          <Shape
            name="Part"
            rows={[
              ["id, label", "What it is, and its name", "Required"],
              ["state", "triage, backlog, unstarted, started, completed, canceled, duplicate: its mark"],
              ["progress", "How full the mark of a started group is, from 0 to 1. Half when left out"],
              ["color", "A color for its mark, as a hex value"],
              ["items", "id, title, identifier, priority (1 urgent, 2 high, 3 medium, 4 low), tags, project, assignee, meta", "Required"],
            ]}
          />
          <Text size="body">
            <Link href="/pages/work-tag/" variant="inline">WorkTag</Link> is the label on a card, on its own. <Link href="/pages/work-status/" variant="inline">WorkStatus</Link> is the mark.
          </Text>
        </Part>
      </Section>
    <Source name="work-board" />
  </Doc>;
}
