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
    <Section name="Someone’s picks"><Example name="bracket/picks" /></Section>
    <Section name="Filling it in"><Example name="bracket/fill-in" /></Section>
    <Section name="Three to a match"><Example name="bracket/three" /></Section>
    <Section name="Use">
      <Text>Give every round from the start, and leave the matches of those to come empty: their places stand open. Each <Code>person</Code> is a small <Link href="/pages/avatar/" variant="inline">Avatar</Link> with the name, alone or in a <Link href="/pages/profile-card/" variant="inline">PressCard</Link>. In a narrow place, such as a phone, the rounds follow each other, swipe sideways and open where the cup has got to.</Text>
    </Section>
    <Section name="Props">
      <Props
        of="Bracket"
        rows={[
          ["label", "Names the bracket for a screen reader"],
          ["rounds", "From the first round to the final. Each has a name, a note such as its dates, and matches in order: the first two lead to the first of the next round. A match has its sides and, once decided, the id of who won. Its pick is marked right or wrong, a guess is a match that is only what someone said, and its note says what is special about it"],
          ["own", "The id of the reader, whose way through is drawn in blue"],
          ["champion", "Over the final: who won, or who someone said will, as an Avatar of size profile with the name. Null keeps its room until then"],
          ["onPick", "Makes every line a button to say who goes on. It gets the round, the match and the id"],
        ]}
      />
    </Section>
    <Source name="bracket" />
  </Doc>;
}
