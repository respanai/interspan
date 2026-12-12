import { Code, Kbd, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Command" };

export default function Page() {
  return (
    <Doc path="/pages/command/" name="Command" lead="Search for a site. Opens pages, copies values, runs actions.">
      <Section name="Command">
        <Example name="command/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>items</Code>, "group, title, trail, keywords, and one of href, copy or run.", "Required"],
            [<Code key="2" copy>placeholder</Code>, "What the field asks for.", "Required"],
          ]}
        />
      </Section>
      <Section name="Keys">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            [<span key="1"><Kbd>Command</Kbd><Kbd>K</Kbd></span>, "Opens and closes. Ctrl K elsewhere."],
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
