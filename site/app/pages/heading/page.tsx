import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A title, the line under it and its actions, spaced as one unit.";

export const metadata = docMetadata("Heading", LEAD, "/pages/heading/");

export default function Page() {
  return (
    <Doc path="/pages/heading/" name="Heading" lead={LEAD}>
      <Section name="A page">
        <Example name="heading/page" />
      </Section>
      <Section name="A part and a group">
        <Example name="heading/section" />
      </Section>
      <Section name="Badges and facts">
        <Example name="heading/facts" />
      </Section>
      <Section name="Props">
        <Table
          columns={[
            { name: "Prop", nowrap: true },
            { name: "Values", under: true },
            { name: "Default", tone: "secondary", narrow: true },
          ]}
          rows={[
            [
              <Code key="0" copy>
                title
              </Code>,
              "The words",
              "Required",
            ],
            [
              <Code key="rename" copy>rename</Code>,
              "Set label, editing and onEditingChange to edit the title in place on double-click or from a menu. Save the trimmed title in onSave. Throw an error to keep the draft visible.",
              "None",
            ],
            [
              <Code key="1" copy>
                size
              </Code>,
              "display (h1), title (h2), heading (h3)",
              "display",
            ],
            [
              <Code key="2" copy>
                description
              </Code>,
              "One or two sentences, 24 under a page title, 16 under the others",
              "None",
            ],
            [
              <Code key="badges" copy>
                badges
              </Code>,
              "Beside the title: a Badge, a star",
              "None",
            ],
            [
              <Code key="facts" copy>
                facts
              </Code>,
              "name and value for each, on one line under the title",
              "None",
            ],
            [
              <Code key="3" copy>
                actions
              </Code>,
              "Buttons on the title's line, at the end",
              "None",
            ],
            [
              <Code key="4" copy>
                id
              </Code>,
              "For a link to the title",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="heading" />
    </Doc>
  );
}
