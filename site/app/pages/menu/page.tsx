import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A button that opens a list of actions.";

export const metadata = docMetadata("Menu", LEAD, "/pages/menu/");

export default function Page() {
  return (
    <Doc path="/pages/menu/" name="Menu" lead={LEAD}>
      <Section name="Menu">
        <Example name="menu/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="icon" copy>icon</Code>, "Show only the icon. The label remains the accessible name.", "None"],
            [<Code key="0" copy>label</Code>, "Names the group of actions, on the button.", "Required"],
            [<Code key="1" copy>items</Code>, "name, and href for a place, onSelect for an action, or form, the id of a form to submit (Sign out).", "Required"],
            [<Code key="group" copy>items[].group</Code>, "A change of group separates adjacent sets of actions.", "None"],
            [<Code key="mark" copy>items[].icon</Code>, "A mark in the leading column. Text stays aligned across rows.", "None"],
            [<Code key="align" copy>align</Code>, "start, or end for a menu at the end of a row, such as a header's.", "start"],
            [<Code key="risk" copy>items[].danger</Code>, "Use for destructive actions that open a confirmation.", "false"],
            [<Code key="2" copy>size</Code>, "small, large", "small"],
            [<Code key="variant" copy>variant</Code>, "secondary, or primary when opening it is the one filled action in view. Not with icon.", "secondary"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Enter, Space, Down", "Open, on the first action."],
            ["Up", "Open, on the last action."],
            ["Arrow keys, Home, End", "Move between actions."],
            ["Escape", "Close, back on the button."],
            ["Tab", "Close and move on."],
          ]}
        />
      </Section>
      <Source name="menu" />
    </Doc>
  );
}
