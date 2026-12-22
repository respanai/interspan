import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "One selected thing, in detail, beside the work or over it.";

export const metadata = docMetadata("Inspector", LEAD, "/pages/inspector/");

export default function Page() {
  return (
    <Doc path="/pages/inspector/" name="Inspector" lead={LEAD}>
      <Section name="Docked">
        <Example name="inspector/docked" />
      </Section>
      <Section name="Sheet">
        <Example name="inspector/sheet" />
      </Section>
      <Section name="Column">
        <Example name="inspector/column" />
      </Section>
      <Section name="Inspector">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>title</Code>, "The selected thing's name", "Required"],
            [<Code key="b" copy>status</Code>, "Its state, label and tone, or a list of the few that hold at once", "None"],
            [<Code key="c" copy>description</Code>, "One line under the title: when, where, who, an id to copy", "None"],
            [<Code key="f" copy>open</Code>, "Given, it is a sheet over the page, and this says whether it is open", "None"],
            [<Code key="d" copy>onClose</Code>, "The cross and Escape; on a sheet, a press on the page too. Left out, it stands open in a column", "None"],
            [<Code key="g" copy>onPrevious, onNext</Code>, "The thing before and after it in its list. The one left out is held", "None"],
            [<Code key="h" copy>loading</Code>, "What it holds goes faint until the next is in. With nothing yet, the body is blank", "false"],
            [<Code key="i" copy>actions</Code>, "Buttons in view under the sections, the main one first", "None"],
            [<Code key="e" copy>children</Code>, "InspectorSection, one per kind of detail", "Required"],
          ]}
        />
      </Section>
      <Section name="Sections">
        <Table
          columns={[{ name: "Part", nowrap: true }, { name: "Use" }]}
          rows={[
            [<Code key="a" copy>InspectorSection</Code>, "A name, then its content in body text. Sections part by a hairline and equal space"],
            [<Code key="b" copy>Properties</Code>, "Named facts, one per row, values from one edge. Never a sentence. A row's tone colors its value by meaning; before shows what a value was, with an arrow; strong marks the one row the others add up to, a total or the chosen one"],
            [<Code key="c" copy>Dock</Code>, "The work and the panel side by side. On a phone the panel lies over the screen"],
          ]}
        />
      </Section>
      <Source name="inspector" />
    </Doc>
  );
}
