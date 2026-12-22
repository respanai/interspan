import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Something earned, on a profile, a board or after a name.";
export const metadata = docMetadata("Award", LEAD, "/pages/award/");

export default function Page() {
  return <Doc path="/pages/award/" name="Award" lead={LEAD}>
    <Section name="Levels"><Example name="award/basic" /></Section>
    <Section name="Pictures"><Example name="award/pictures" /></Section>
    <Section name="After a name"><Example name="award/inline" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="name">name</Code>, "What it is called, or who holds it. Read out where it is not shown."],
      [<Code key="art">art</Code>, "Its picture: crown, rocket, bolt, pickaxe, trophy, flag, flame, broom, target, star, swords, heart or shield."],
      [<Code key="count">count</Code>, "How many times it was earned, which sets its level: 1, 5 or 15 times. 0 is not yet: a gray shape."],
      [<Code key="size">size</Code>, "small in a line of words, large with its name."],
      [<Code key="showName">showName</Code>, "Sets the name under the picture."],
      [<Code key="description">description</Code>, "What it is for, under the name."],
      [<Code key="progress">progress</Code>, "The level, and a square for each time the next one takes."],
      [<Code key="href">href</Code>, "Where the name leads: the person who holds it."],
    ]} /></Section>
    <Source name="award" />
  </Doc>;
}
