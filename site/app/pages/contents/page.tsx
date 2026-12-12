import { Code, Contents, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Contents" };

export default function Page() {
  return (
    <Doc
      path="/pages/contents/"
      name="Contents"
      lead="The parts of the page you are reading, as links to them. Small, soft, no numbers."
    >
      <Section name="Contents">
        <Example name="contents/basic" />
      </Section>
      <Section name="Two columns">
        <Example name="contents/columns" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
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
          ]}
        />
      </Section>
      <Source name="contents" />
    </Doc>
  );
}
