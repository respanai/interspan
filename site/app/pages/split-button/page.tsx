import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "One action, joined to a button that opens its close relatives.";

export const metadata = docMetadata("SplitButton", LEAD, "/pages/split-button/");

export default function Page() {
  return (
    <Doc path="/pages/split-button/" name="SplitButton" lead={LEAD}>
      <Section name="SplitButton">
        <Example name="splitbutton/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="SplitButton"
        rows={[
          ["children", "The main action’s words."],
          ["onClick, href, copy", "What the main action does, where it goes, or the text it copies. With copy it says Copied for a moment, in its own width.", "Required"],
          ["label", "Names the opener for a screen reader: More ways to copy."],
          ["items", "As in Menu."],
          ["size", "small, large", "small"],
        ]}
      />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Tab", "The main action and the opener are two stops."],
            ["Enter, Space, Down on the opener", "Open, on the first action."],
            ["Arrow keys, Escape", "As in Menu."],
          ]}
        />
      </Section>
      <Source name="menu" />
    </Doc>
  );
}
