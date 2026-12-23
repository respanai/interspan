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
      <Section name="Live results">
        <Example name="command/live" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="1" copy>items</Code>, "group, title, icon, detail, trail or keys, keywords, and one of href, copy or run.", "Required"],
            [<Code key="sources" copy>sources</Code>, "name and load, for what is looked up while typing. Each shows as it answers and can fail on its own.", "None"],
            [<Code key="start" copy>start</Code>, "The groups listed before anything is typed.", "The first"],
            [<Code key="2" copy>placeholder</Code>, "What the field asks for.", "Required"],
            [<Code key="icon" copy>icon</Code>, "A decorative icon before Search in the desktop sidebar.", "None"],
            [<Code key="open" copy>open, onOpenChange</Code>, "Held by the page, which draws its own opener. The keys still open it.", "Its own trigger"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            [<span key="1"><Kbd>Command</Kbd><Kbd>K</Kbd></span>, "Opens and closes. Ctrl K on Windows and Linux."],
            [<Kbd key="2">/</Kbd>, "Opens, unless a field has focus, or chordOnly is set."],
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
