import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A file’s change, from unified diff text.";
export const metadata = docMetadata("DiffBlock", LEAD, "/pages/diff-block/");

export default function Page() {
  return <Doc path="/pages/diff-block/" name="DiffBlock" lead={LEAD}>
    <Section name="File change"><Example name="diffblock/basic" /></Section>
    <Section name="Lines in a table"><Example name="diffblock/stat" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="diff">diff</Code>, "Unified diff text."],
      [<Code key="title">title</Code>, "The file’s path."],
      [<Code key="copy">copy</Code>, "A Copy button in the head. Shown when left out."],
      [<Code key="showStats">showStats</Code>, "How many lines were added and removed. Shown when left out."],
      [<Code key="maxHeight">maxHeight</Code>, "compact scrolls a long diff, full shows all of it."],
    ]} /></Section>
    <Source name="diff-block" />
  </Doc>;
}
