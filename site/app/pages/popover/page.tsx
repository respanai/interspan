import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A button that opens a small panel.";

export const metadata = docMetadata("Popover", LEAD, "/pages/popover/");

const prop = (name: string) => (
  <Code key={name} copy>
    {name}
  </Code>
);
const PROPS = [{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "secondary" as const, narrow: true }];

export default function Page() {
  return (
    <Doc path="/pages/popover/" name="Popover" lead={LEAD}>
      <Section name="Fields">
        <Example name="popover/basic" />
        <Text size="body">
          Give <Code>value</Code> once something is set, so the filter reads without opening it. Children can be a function that
          takes <Code>close</Code>. A Field with <Code>autoFocus</Code> takes focus as it opens.
        </Text>
      </Section>
      <Section name="Inline">
        <Example name="popover/inline" />
        <Text size="body">
          What a shortened list leaves out. <Code>title</Code> names it, since “+3” alone doesn’t.
        </Text>
      </Section>
      <Section name="In a dialog">
        <Example name="popover/dialog" />
        <Text size="body">A Picker, Menu or date inside it opens over it. Escape closes one at a time.</Text>
      </Section>
      <Section name="Which one">
        <Table
          columns={[{ name: "For", nowrap: true }, { name: "Use" }]}
          rows={[
            ["Fields, a short list, details", "Popover"],
            ["Actions", "Menu"],
            ["A choice", "Picker, or Select in a form"],
            ["A few words on hover", "Tooltip or HoverCard"],
            ["A task that needs an answer", "Dialog"],
          ]}
        />
      </Section>
      <Section name="Props">
        <Table
          columns={PROPS}
          rows={[
            [prop("label"), "The button’s words.", "Required"],
            [prop("value"), "What is set now, after the label.", "None"],
            [prop("onClear"), "Joins a cross to the button while there is a value.", "None"],
            [prop("title"), "A name over the content, read out with the button.", "None"],
            [prop("children"), "What it holds, or a function that takes close.", "Required"],
            [prop("variant"), "secondary, plain, inline", "secondary"],
            [prop("leftIcon"), "A mark before the words.", "None"],
            [prop("icon"), "Only a mark. The label is read out.", "None"],
            [prop("size"), "small, large", "small"],
            [prop("align"), "start, or end for a button at the end of a row.", "start"],
            [prop("width"), "panel is 320. fit is as wide as its words, up to 320.", "panel"],
            [prop("open"), "With onOpenChange, holds the open state yourself.", "None"],
            [prop("disabled"), "true, false", "false"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Enter, Space", "Open, on the first thing in it."],
            ["Tab", "Move through it, then close and go on from the button."],
            ["Escape", "Close, back on the button."],
          ]}
        />
      </Section>
      <Source name="popover" />
    </Doc>
  );
}
