import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A frame for an embedded terminal, with keys and a status line.";
export const metadata = docMetadata("TerminalFrame", LEAD, "/pages/terminal-frame/");

export default function Page() {
  return <Doc path="/pages/terminal-frame/" name="TerminalFrame" lead={LEAD}>
    <Section name="Session"><Example name="terminalframe/basic" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="children">children</Code>, "The terminal’s canvas."],
      [<Code key="label">label</Code>, "Names it for a screen reader."],
      [<Code key="keys">keys</Code>, "Buttons for keys a phone lacks."],
      [<Code key="status">status</Code>, "One line on the session’s state."],
      [<Code key="resizable">resizable</Code>, "A grip under the canvas, with onResizeStart."],
    ]} /></Section>
    <Source name="terminal-frame" />
  </Doc>;
}
