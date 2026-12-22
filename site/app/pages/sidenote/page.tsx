import { Code, Sidenote, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A note in the margin, level with the paragraph it belongs to.";

export const metadata = docMetadata("Sidenote", LEAD, "/pages/sidenote/");

export default function Page() {
  return (
    <Doc path="/pages/sidenote/" name="Sidenote" lead={LEAD}>
      <Section name="Live">
        <Sidenote note="This note. On a wide window it stands in the fourth column; narrower, it follows on a hairline.">
          <Text size="body">
            A document keeps its line of reading clear. What a reader may skip goes beside it, the way a printed book
            keeps an aside in the margin instead of the middle of a sentence.
          </Text>
        </Sidenote>
      </Section>
      <Section name="Example">
        <Example name="sidenote/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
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
