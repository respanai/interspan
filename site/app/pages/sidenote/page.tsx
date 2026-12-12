import { Code, Sidenote, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Sidenote" };

export default function Page() {
  return (
    <Doc path="/pages/sidenote/" name="Sidenote" lead="A note in the margin, level with the paragraph it belongs to.">
      <Section name="In a page">
        <Sidenote note="This note. On a wide window it stands in the fourth column; narrower, it follows on a hairline.">
          <Text size="body">
            A document keeps its line of reading clear. What a reader may skip goes beside it, the way a printed book
            keeps an aside in the margin instead of the middle of a sentence.
          </Text>
        </Sidenote>
      </Section>
      <Section name="Sidenote">
        <Example name="sidenote/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                note
              </Code>,
              "The remark. A sentence or two.",
              "Required",
            ],
            [
              <Code key="2" copy>
                children
              </Code>,
              "The paragraph it belongs to.",
              "Required",
            ],
          ]}
        />
      </Section>
      <Source name="sidenote" />
    </Doc>
  );
}
