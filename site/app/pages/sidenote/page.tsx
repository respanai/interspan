import { Sidenote, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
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
        <Props
        of="Sidenote"
        rows={[
          ["note", "The remark. A sentence or two."],
          ["children", "The paragraph it belongs to."],
        ]}
      />
      </Section>
      <Source name="sidenote" />
    </Doc>
  );
}
