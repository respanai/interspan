import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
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
      <Section name="Reactions">
        <Example name="menu/reactions" />
      </Section>
      <Section name="Keys and states">
        <Example name="menu/states" />
      </Section>
      <Section name="Props">
        <Props
        of="Menu"
        rows={[
          ["icon", "Show only the icon. The label remains the accessible name."],
          ["label", "Names the group of actions, on the button."],
          ["items", "name, and href for a place, onSelect for an action, or form, the id of a form to submit (Sign out)."],
          ["items[].group", "A change of group separates adjacent sets of actions."],
          ["items[].icon", "A mark in the leading column. Text stays aligned across rows."],
          ["items[].checked", "On or off, with onChange. Carries a tick."],
          ["items[].options", "value and label each, with value and onChange on the item. The picked one carries the tick."],
          ["items[].disabled", "Shown and read out, not pressed.", "false"],
          ["items[].keys", "The keys that do the same, by name. The page listens for them."],
          ["reactions", "quick, groups, selected and onChange: a row of emoji over a message’s actions, with all the others at its end. Five fit a phone."],
          ["longPress", "For a message. On touch no button is in view, and a finger that rests on the message opens the menu as a sheet from the window’s foot."],
          ["align", "start, or end for a menu at the end of a row, such as a header’s.", "start"],
          ["items[].danger", "Use for destructive actions that open a confirmation.", "false"],
          ["size", "small, large", "small"],
          ["variant", "secondary, primary when opening it is the one filled action in view, or plain for words with no fill, in an app’s bar. Not with icon.", "secondary"],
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
            ["Left, Right", "Move along the reactions."],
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
