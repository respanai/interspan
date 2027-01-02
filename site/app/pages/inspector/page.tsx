import { Code, Table } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "One selected thing, in detail, beside the work or over it.";

export const metadata = docMetadata("Inspector", LEAD, "/pages/inspector/");

export default function Page() {
  return (
    <Doc path="/pages/inspector/" name="Inspector" lead={LEAD} wide>
      <Section name="Docked">
        <Example name="inspector/docked" />
      </Section>
      <Section name="Views">
        <Example name="inspector/views" />
      </Section>
      <Section name="Back and tools">
        <Example name="inspector/tools" />
      </Section>
      <Section name="Sheet">
        <Example name="inspector/sheet" />
      </Section>
      <Section name="Sheet beside its list">
        <Example name="inspector/beside" />
      </Section>
      <Section name="Column">
        <Example name="inspector/column" />
      </Section>
      <Section name="Inspector">
        <Props
        of="Inspector"
        rows={[
          ["title", "The selected thing’s name"],
          ["issue", "The issue it is about, before the title: its key and how urgent it is"],
          ["mark", "How it stands, as a mark alone before the title: mark, tone and label"],
          ["status", "Its state, label, tone and mark, or a list of the few that hold at once"],
          ["description", "One line under the title: when, where, who, an id to copy"],
          ["views", "One panel for several things about the work: a tab for each stands in the head, in the title’s place, and the title is only read out. On a sheet with foot, every view has the height of the tallest", "None"],
          ["open", "Given, it is a sheet over the page, and this says whether it is open", "None"],
          ["onClose", "The cross and Escape; on a sheet, a press on the page too. Left out, it stands open in a column"],
          ["beside", "On a sheet: from 1100 px the page stays in use beside it, so a press on another row shows that row", "false"],
          ["foot", "On a sheet with a few facts: on a phone it comes up from the window’s foot, as tall as what it holds", "false"],
          ["onPrevious, onNext", "The thing before and after it in its list. The one left out is held. On a sheet, Up and Down do the same"],
          ["loading", "What it holds goes faint until the next is in. With nothing yet, the body is blank"],
          ["actions", "Buttons in view under the sections, the main one first"],
          ["tools", "Two or three icon buttons beside the cross, for the whole thing. With them the title keeps to one line"],
          ["onBack", "A chevron before the title, back to the list it was opened from in the same panel"],
          ["children", "InspectorSection, one per kind of detail. More than fits one view goes in Tabs with variant line, straight in the inspector, its sections in each tab", "Required"],
          ["meta", "The older name of description"],
        ]}
      />
      </Section>
      <Section name="Sections">
        <Table
          columns={[{ name: "Part", nowrap: true }, { name: "Use" }]}
          rows={[
            [<Code key="a" copy>InspectorSection</Code>, "A name, then its content in body text. Sections part by a hairline and equal space"],
            [<Code key="b" copy>Properties</Code>, "Named facts, one per row, values from one edge. Never a sentence. A row’s tone colors its value by meaning; before shows what a value was, with an arrow; strong marks the one row the others add up to, a total or the chosen one"],
            [<Code key="c" copy>Dock</Code>, "The work and the panel side by side. On a phone the panel lies over the screen"],
          ]}
        />
      </Section>
      <Section name="Parts’ props">
        <Part name="InspectorSection">
          <Props
            of="InspectorSection"
            rows={[
              ["name", "The section’s name"],
              ["children", "What it holds"],
            ]}
          />
        </Part>
        <Part name="Properties">
          <Props
            of="Properties"
            rows={[
              ["items", "name and value for each. tone colors a value by meaning, before shows what it was, strong marks a total."],
            ]}
          />
        </Part>
        <Part name="Dock">
          <Props
            of="Dock"
            rows={[
              ["panel", "The panel, or null when there is none"],
              ["children", "The work"],
            ]}
          />
        </Part>
      </Section>
      <Source name="inspector" />
    </Doc>
  );
}
