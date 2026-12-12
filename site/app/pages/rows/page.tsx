import { Code, Rows, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Links on ruled lines. The whole line is the link.";

export const metadata = docMetadata("Rows", LEAD, "/pages/rows/");

export default function Page() {
  return (
    <Doc path="/pages/rows/" name="Rows" lead={LEAD}>
      <Section name="Example">
        <Example name="rows/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                href
              </Code>,
              "Where the line goes.",
              "Required",
            ],
            [
              <Code key="2" copy>
                title
              </Code>,
              "What it is.",
              "Required",
            ],
            [
              <Code key="3" copy>
                lead
              </Code>,
              "A date or a number, before the title.",
              "None",
            ],
            [
              <Code key="4" copy>
                trail
              </Code>,
              "A category or a place, at the end.",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="rows" />
    </Doc>
  );
}
