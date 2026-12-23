import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "The menu a right click opens.";

export const metadata = docMetadata("ContextMenu", LEAD, "/pages/context-menu/");

export default function Page() {
  return (
    <Doc path="/pages/context-menu/" name="ContextMenu" lead={LEAD}>
      <Section name="ContextMenu">
        <Example name="contextmenu/basic" />
        <Text size="body">
          Nothing on the page says it is there, so keep every action reachable another way, such as a <Code>Menu</Code> at the row’s
          end.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="ContextMenu"
          rows={[
            ["label", "Names the actions, for a screen reader"],
            ["items", "The same items as Menu"],
            ["children", "One element it opens over"],
          ]}
        />
      </Section>
      <Section name="Opens on">
        <Table
          columns={[{ name: "With", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Right click", "Open at the pointer."],
            ["Long press", "Open under the finger."],
            ["Shift F10, Menu key", "Open under what has focus."],
          ]}
        />
      </Section>
      <Source name="menu" />
    </Doc>
  );
}
