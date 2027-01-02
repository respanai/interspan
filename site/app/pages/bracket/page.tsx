import { Code, Link, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "A knockout: who met whom, who went on, and the way to the final.";
export const metadata = docMetadata("Bracket", LEAD, "/pages/bracket/");

export default function Page() {
  return <Doc path="/pages/bracket/" name="Bracket" lead={LEAD} wide>
    <Section name="A cup"><Example name="bracket/basic" /></Section>
    <Section name="Three to a match"><Example name="bracket/three" /></Section>
    <Section name="Use">
      <Text>Give every round from the start, and leave the matches of those to come empty: their places stand open. Each <Code>person</Code> is a small <Link href="/pages/avatar/" variant="inline">Avatar</Link> with the name, alone or in a <Link href="/pages/profile-card/" variant="inline">PressCard</Link>. In a narrow place, such as a phone, the rounds swipe sideways and open where the cup has got to.</Text>
    </Section>
    <Section name="Props">
      <Props
        of="Bracket"
        rows={[
          ["label", "Names the bracket for a screen reader"],
          ["rounds", "From the first round to the final. Each has a name, a note such as its dates, and matches in order: the first two lead to the first of the next round. A match has its sides and, once decided, the id of who won"],
          ["own", "The id of the reader, whose way through is drawn in blue"],
        ]}
      />
    </Section>
    <Source name="bracket" />
  </Doc>;
}
