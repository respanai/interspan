import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Show the same issues in a grouped list or a board. Move an issue by dragging its card or choosing a destination in its menu.";
export const metadata = docMetadata("WorkBoard", LEAD, "/pages/work-board/");

export default function Page() {
  return <Doc path="/pages/work-board/" name="WorkBoard" lead={LEAD}>
    <Section name="Issues"><Example name="workboard/basic" /></Section>
    <Section name="Navigation">
      <Text>Focus an issue. Use Up and Down or K and J to step between issues. Home and End jump to the first and last issue. On the board use Left and Right to change columns. Press Enter to open the issue.</Text>
      <Text>The board scrolls horizontally. The surrounding page or panel handles vertical scrolling.</Text>
    </Section>
    <Section name="Data and actions">
      <Text>Give <Code>WorkBoard</Code> a label and a view of list or board. Each group has an id, label and items. A state and optional hex color set its status icon. Each item needs an id and title. Priority runs from 0 for none through urgent, high, medium and low.</Text>
      <Text>Use <Code>onOpen</Code> to open an item by id and <Code>selected</Code> to mark it. To enable creation in a group supply <Code>onCreate</Code>. To enable moves supply <Code>onMove</Code> and update the groups using the item id and destination group id. Set disabled on individual items or the entire view.</Text>
      <Text>Reuse <Code>WorkTag</Code> anywhere an issue label appears. Each tag takes a label and an optional three or six digit hex color or a named tone.</Text>
    </Section>
    <Source name="work-board" />
  </Doc>;
}
