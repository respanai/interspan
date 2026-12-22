import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A label on a work item, in its own color.";
export const metadata = docMetadata("WorkTag", LEAD, "/pages/work-tag/");

export default function Page() {
  return <Doc path="/pages/work-tag/" name="WorkTag" lead={LEAD}>
    <Section name="Labels"><Example name="worktag/basic" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="label">label</Code>, "The label’s words."],
      [<Code key="tone">tone</Code>, "The label’s color. Gray when left out."],
      [<Code key="color">color</Code>, "A color from your own data, as a hex value. It wins over the tone."],
    ]} /></Section>
    <Source name="work-board" />
  </Doc>;
}
