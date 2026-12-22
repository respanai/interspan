import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "The menu a right click opens.";

export const metadata = docMetadata("ContextMenu", LEAD, "/pages/context-menu/");

const prop = (name: string) => (
  <Code key={name} copy>
    {name}
  </Code>
);
const PROPS = [{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "secondary" as const, narrow: true }];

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
        <Table
          columns={PROPS}
          rows={[
            [prop("label"), "Names the actions, for a screen reader.", "Required"],
            [prop("items"), "The same items as Menu.", "Required"],
            [prop("children"), "One element it opens over.", "Required"],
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
