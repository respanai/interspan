import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Something earned, on a profile, a board or after a name.";
export const metadata = docMetadata("Award", LEAD, "/pages/award/");

export default function Page() {
  return <Doc path="/pages/award/" name="Award" lead={LEAD}>
    <Section name="Levels"><Example name="award/basic" /></Section>
    <Section name="Tiers"><Example name="award/tiers" /></Section>
    <Section name="Honors"><Example name="award/honors" /></Section>
    <Section name="Earned once, then progress"><Example name="award/once" /></Section>
    <Section name="Pictures"><Example name="award/pictures" /></Section>
    <Section name="After a name"><Example name="award/inline" /></Section>
    <Section name="A streak"><Example name="award/streak" /></Section>
    <Section name="Just earned"><Example name="award/new" /></Section>
    <Section name="Props"><Props
        of="Award"
        rows={[
          ["name", "What it is called, or who holds it. Read out where it is not shown."],
          ["art", "Its picture: crown, rocket, bolt, pickaxe, trophy, flag, flame, broom, target, star, swords, heart, shield, chest, sprout, bloom, tree, house, pot, book, lamp, telescope, mug, stopwatch, branch, pull, calendar, bots, shoe, hundred, podium, medal, coins, bubble, hourglass, list, second or third. An honor has its own: honorGoat, honorTen, honorCrown, honorOne, honorCup or honorStar."],
          ["count", "How many times it was earned, which sets its level: 1, 5 or 15 times. 0 is not yet: a gray shape."],
          ["tier", "How hard it is to earn, which sets its color in place of the level: common a dull brown, rare blue, epic purple over pink, legendary bands of pink, purple and teal. honor is for the very few: a plate, the reverse of the page, with its name on it at any size."],
          ["size", "small in a line of words, large with its name."],
          ["showName", "Sets the name under the picture. An honor always says it."],
          ["showCount", "The picture alone: how many right after it, as one thing that never parts over two lines. A streak's flame and its days."],
          ["description", "What it is for, under the name."],
          ["progress", "Large with its name: the level, and a square for each time the next one takes, in place of how many times. For what is earned once and then only grows."],
          ["href", "Where the name leads: the person who holds it."],
          ["avatar", "The picture of who holds it, { src }, before the name. Initials stand in without one."],
        ]}
      /></Section>
    <Section name="NewAwards props"><Props
        of="NewAwards"
        rows={[
          ["label", "Read out for the list."],
          ["items", "What was earned, in the order it arrives: art, name, count, description, and either tier or was (the count before). Without a tier, a level reached since is said in place of the description."],
        ]}
      /></Section>
    <Source name="award" />
  </Doc>;
}
