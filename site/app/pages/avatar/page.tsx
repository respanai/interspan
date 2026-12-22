import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "The square mark of a person, an agent or the system.";
export const metadata = docMetadata("Avatar", LEAD, "/pages/avatar/");

export default function Page() {
  return <Doc path="/pages/avatar/" name="Avatar" lead={LEAD}>
    <Section name="People and agents"><Example name="avatar/basic" /></Section>
    <Section name="Round"><Example name="avatar/round" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="name">name</Code>, "Gives the initials, and the name read out."],
      [<Code key="src">src</Code>, "A picture. The initials stay if it can’t load."],
      [<Code key="kind">kind</Code>, "person, agent or system. Agents wear inverse ink."],
      [<Code key="size">size</Code>, "small in a line of text, large beside a name and its description."],
      [<Code key="round">round</Code>, "A circle, for a face among round ones."],
      [<Code key="showName">showName</Code>, "Sets the name beside the mark."],
      [<Code key="description">description</Code>, "More on it, beside the name: a role, a handle."],
    ]} /></Section>
    <Source name="avatar" />
  </Doc>;
}
