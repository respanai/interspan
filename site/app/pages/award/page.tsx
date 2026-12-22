import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Something earned, on a profile, a board or after a name.";
export const metadata = docMetadata("Award", LEAD, "/pages/award/");

export default function Page() {
  return <Doc path="/pages/award/" name="Award" lead={LEAD}>
    <Section name="Earned and not yet"><Example name="award/basic" /></Section>
    <Section name="After a name"><Example name="award/inline" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="name">name</Code>, "What it is called, or who holds it. Read out where it is not shown."],
      [<Code key="icon">icon</Code>, "An svg on a 16 grid, drawn in currentColor."],
      [<Code key="size">size</Code>, "small in a line of words, large beside its name."],
      [<Code key="showName">showName</Code>, "Sets the name beside the mark."],
      [<Code key="description">description</Code>, "What it is for, under the name."],
      [<Code key="count">count</Code>, "How many times it was earned. 0 is not yet: the square is a line."],
      [<Code key="href">href</Code>, "Where the name leads: the person who holds it."],
    ]} /></Section>
    <Source name="award" />
  </Doc>;
}
