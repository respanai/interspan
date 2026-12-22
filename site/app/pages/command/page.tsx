import { Code, Kbd, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Site search. Opens pages, copies values, runs actions.";

export const metadata = docMetadata("Command", LEAD, "/pages/command/");

export default function Page() {
  return (
    <Doc path="/pages/command/" name="Command" lead={LEAD}>
      <Section name="Example">
        <Example name="command/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="1" copy>items</Code>, "group, title, trail, keywords, and one of href, copy or run.", "Required"],
            [<Code key="2" copy>placeholder</Code>, "What the field asks for.", "Required"],
            [<Code key="icon" copy>icon</Code>, "A decorative icon before Search in the desktop sidebar.", "None"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            [<span key="1"><Kbd>Command</Kbd><Kbd>K</Kbd></span>, "Opens and closes. Ctrl K on Windows and Linux."],
            [<Kbd key="2">/</Kbd>, "Opens, unless a field has focus."],
            [<span key="3"><Kbd>ArrowUp</Kbd><Kbd>ArrowDown</Kbd></span>, "Moves. Wraps at the ends."],
            [<Kbd key="4">Enter</Kbd>, "Opens, copies or runs."],
            [<Kbd key="5">Escape</Kbd>, "Closes."],
          ]}
        />
      </Section>
      <Source name="command" />
    </Doc>
  );
}
