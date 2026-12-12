import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Tabs" };

export default function Page() {
  return (
    <Doc path="/pages/tabs/" name="Tabs" lead="Views of one thing, one open at a time.">
      <Section name="Line">
        <Example name="tabs/basic" />
      </Section>
      <Section name="Switch">
        <Example name="tabs/switch" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>label</Code>, "What the tabs are views of, for a screen reader.", "Required"],
            [<Code key="3" copy>variant</Code>, "line for parts of a page, switch for views of one thing.", "Required"],
            [<Code key="2" copy>tabs</Code>, "A name and its content for each. Names must differ.", "Required"],
            [<Code key="4" copy>defaultValue</Code>, "The name of the tab open at first.", "The first"],
            [<Code key="5" copy>value</Code>, "The open tab's name, when the page holds it. Give onValueChange with it.", "None"],
            [<Code key="6" copy>onValueChange</Code>, "Runs with the name of the tab chosen.", "None"],
          ]}
        />
      </Section>
      <Source name="tabs" />
    </Doc>
  );
}
