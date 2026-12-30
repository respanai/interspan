import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Something earned, on a profile, a board or after a name.";
export const metadata = docMetadata("Award", LEAD, "/pages/award/");

export default function Page() {
  return <Doc path="/pages/award/" name="Award" lead={LEAD}>
    <Section name="Levels"><Example name="award/basic" /></Section>
    <Section name="Pictures"><Example name="award/pictures" /></Section>
    <Section name="After a name"><Example name="award/inline" /></Section>
    <Section name="Just earned"><Example name="award/new" /></Section>
    <Section name="Props"><Props
        of="Award"
        rows={[
          ["name", "What it is called, or who holds it. Read out where it is not shown."],
          ["art", "Its picture: crown, rocket, bolt, pickaxe, trophy, flag, flame, broom, target, star, swords, heart, shield, chest, sprout, bloom, tree, house, pot, book, lamp, telescope or mug."],
          ["count", "How many times it was earned, which sets its level: 1, 5 or 15 times. 0 is not yet: a gray shape."],
          ["size", "small in a line of words, large with its name."],
          ["showName", "Sets the name under the picture."],
          ["description", "What it is for, under the name."],
          ["progress", "The level, and a square for each time the next one takes."],
          ["href", "Where the name leads: the person who holds it."],
        ]}
      /></Section>
    <Section name="NewAwards props"><Props
        of="NewAwards"
        rows={[
          ["label", "Read out for the list."],
          ["items", "What was earned, in the order it arrives: art, name, count, was (the count before) and description. A level reached since is said in place of the description."],
        ]}
      /></Section>
    <Source name="award" />
  </Doc>;
}
