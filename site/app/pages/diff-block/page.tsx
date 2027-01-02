import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A file’s change, from unified diff text.";
export const metadata = docMetadata("DiffBlock", LEAD, "/pages/diff-block/");

export default function Page() {
  return <Doc path="/pages/diff-block/" name="DiffBlock" lead={LEAD}>
    <Section name="File change"><Example name="diffblock/basic" /></Section>
    <Section name="Lines in a table"><Example name="diffblock/stat" /></Section>
    <Section name="Props"><Part name="DiffBlock"><Props
        of="DiffBlock"
        rows={[
          ["diff", "Unified diff text."],
          ["title", "The file’s path."],
          ["copy", "A Copy button in the head. Shown when left out."],
          ["showStats", "How many lines were added and removed. Shown when left out."],
          ["maxHeight", "compact scrolls a long diff, full shows all of it."],
        ]}
      /></Part>
      <Part name="DiffStat"><Props of="DiffStat" rows={[["added", "Lines added"], ["removed", "Lines removed"], ["total", "Both together first, in a column of its own", "false"]]} /></Part>
    </Section>
    <Source name="diff-block" />
  </Doc>;
}
