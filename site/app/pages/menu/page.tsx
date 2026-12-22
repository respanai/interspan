import { Code, Table, Text } from "interspan/pages";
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
      <Section name="Settings">
        <Example name="menu/settings" />
        <Text size="body">
          An item with <Code>checked</Code> is on or off, and the menu stays open. One with <Code>options</Code> is one choice of several.
        </Text>
      </Section>
      <Section name="Keys and states">
        <Example name="menu/states" />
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
            [<Code key="checked" copy>items[].checked</Code>, "On or off, with onChange. Carries a tick.", "None"],
            [<Code key="options" copy>items[].options</Code>, "value and label each, with value and onChange on the item. The picked one carries the tick.", "None"],
            [<Code key="disabled" copy>items[].disabled</Code>, "Shown and read out, not pressed.", "false"],
            [<Code key="keys" copy>items[].keys</Code>, "The keys that do the same, by name. The page listens for them.", "None"],
            [<Code key="align" copy>align</Code>, "start, or end for a menu at the end of a row, such as a header's.", "start"],
            [<Code key="risk" copy>items[].danger</Code>, "Use for destructive actions that open a confirmation.", "false"],
            [<Code key="2" copy>size</Code>, "small, large", "small"],
            [<Code key="variant" copy>variant</Code>, "secondary, primary when opening it is the one filled action in view, or plain for words with no fill, in an app's bar. Not with icon.", "secondary"],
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
            ["A letter", "Go to the next action that starts with it."],
            ["Escape", "Close, back on the button."],
            ["Tab", "Close and move on."],
          ]}
        />
      </Section>
      <Source name="menu" />
    </Doc>
  );
}
