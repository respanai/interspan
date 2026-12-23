import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A frame for an embedded terminal, with keys and a status line.";
export const metadata = docMetadata("TerminalFrame", LEAD, "/pages/terminal-frame/");

export default function Page() {
  return <Doc path="/pages/terminal-frame/" name="TerminalFrame" lead={LEAD} wide>
    <Section name="Session"><Example name="terminalframe/basic" /></Section>
    <Section name="Props"><Props
        of="TerminalFrame"
        rows={[
          ["children", "The terminal’s canvas."],
          ["label", "Names it for a screen reader."],
          ["keys", "Buttons for keys a phone lacks."],
          ["status", "One line on the session’s state."],
          ["resizable", "A grip under the canvas, with onResizeStart."],
          ["onResizeStart", "Runs when the grip is pressed, with the pointer event"],
          ["resizeLabel", "Read out for the grip"],
        ]}
      /></Section>
    <Source name="terminal-frame" />
  </Doc>;
}
