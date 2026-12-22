import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A place to write without a box.";

export const metadata = docMetadata("Writing", LEAD, "/pages/writing/");

export default function Page() {
  return (
    <Doc path="/pages/writing/" name="Writing" lead={LEAD}>
      <Section name="A post">
        <Example name="writing/post" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="0" copy>
                size
              </Code>,
              "title, lead, reading, source",
              "Required",
            ],
            [
              <Code key="1" copy>
                label
              </Code>,
              "Read out",
              "Required",
            ],
            [
              <Code key="2" copy>
                value, onChange
              </Code>,
              "What is written",
              "Required",
            ],
            [
              <Code key="3" copy>
                placeholder
              </Code>,
              "What goes there",
              "None",
            ],
            [
              <Code key="4" copy>
                required
              </Code>,
              "true",
              "false",
            ],
            [
              <Code key="5" copy>
                disabled
              </Code>,
              "true",
              "false",
            ],
            [
              <Code key="6" copy>
                ref
              </Code>,
              "The textarea",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="writing" />
    </Doc>
  );
}
