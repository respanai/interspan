import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Where a message to an agent is written. It grows with the words.";

export const metadata = docMetadata("PromptBox", LEAD, "/pages/prompt-box/");

export default function Page() {
  return (
    <Doc path="/pages/prompt-box/" name="PromptBox" lead={LEAD}>
      <Section name="In a conversation">
        <Example name="promptbox/basic" />
      </Section>
      <Section name="On an empty screen">
        <Example name="promptbox/hero" />
      </Section>
      <Section name="On one line">
        <Example name="promptbox/line" />
      </Section>
      <Section name="Nobody can write">
        <Example name="promptbox/closed" />
      </Section>
      <Section name="Not sent">
        <Example name="promptbox/error" />
      </Section>
      <Section name="Props">
        <Props
          of="PromptBox"
          rows={[
            ["value, onChange", "What is written"],
            ["label", "Names the field for a screen reader"],
            ["placeholder", "What to write, in a few words"],
            ["onSubmit", "Runs on Enter. Shift Enter adds a line."],
            ["leading", "Controls at the foot’s start: attach, a model Picker"],
            ["trailing", "Controls at the foot’s end: Send, Stop"],
            ["quote", "What it answers, a MessageQuote with cancel, as the first line of the box"],
            ["attachments", "Files over the words"],
            ["context", "One quiet line over the controls"],
            ["closed", "What stands in its place while nobody can write here, at the same height"],
            ["error", "Why the message did not go, in place of the hint"],
            ["hint", "Keys, hidden on touch"],
            ["variant", "default, hero for an empty screen, or line for a messenger on a phone: a mark or two each side of the words", "default"],
            ["fill", "As wide as what holds it, past 672 px"],
            ["rows", "Lines it stands tall before it grows", "1, or 3 with hero"],
            ["autoGrow", "Grows with the words", "true"],
            ["popover", "A list over the box, such as commands after /"],
            ["preview", "The draft as it will look, when it holds more than words"],
            ["name", "The form field’s name"],
            ["disabled, readOnly", "Cannot be written in"],
            ["textareaRef", "The textarea"],
            ["textareaProps", "role, aria-* and data-* for the textarea, for a list of suggestions"],
            ["onKeyDown, onFocus, onBlur, onSelect, onPaste", "As on a textarea"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Enter", "Sends"],
            ["Shift Enter", "Adds a line"],
          ]}
        />
      </Section>
      <Source name="prompt-box" />
    </Doc>
  );
}
