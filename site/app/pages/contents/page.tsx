import { Code, Contents, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Links to the parts of this page.";

export const metadata = docMetadata("Contents", LEAD, "/pages/contents/");

export default function Page() {
  return (
    <Doc path="/pages/contents/" name="Contents" lead={LEAD}>
      <Section name="Example">
        <Example name="contents/basic" />
      </Section>
      <Section name="Two columns">
        <Example name="contents/columns" />
      </Section>
      <Section name="Rail">
        <Example name="contents/rail" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                items
              </Code>,
              "A name and an anchor for each part.",
              "Required",
            ],
            [
              <Code key="2" copy>
                columns
              </Code>,
              "1, 2",
              "1",
            ],
            [
              <Code key="3" copy>
                rail
              </Code>,
              "Beside the text, in view while it scrolls. Not with columns.",
              "false",
            ],
          ]}
        />
      </Section>
      <Source name="contents" />
    </Doc>
  );
}
