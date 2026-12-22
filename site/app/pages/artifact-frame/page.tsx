import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A page, report or prototype an agent made, shown in a sandbox.";
export const metadata = docMetadata("ArtifactFrame", LEAD, "/pages/artifact-frame/");

export default function Page() {
  return <Doc path="/pages/artifact-frame/" name="ArtifactFrame" lead={LEAD}>
    <Section name="Preview"><Example name="artifactframe/basic" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="title">title</Code>, "Names the frame for a screen reader."],
      [<Code key="srcDoc">srcDoc</Code>, "An inline document. It never runs scripts."],
      [<Code key="src">src</Code>, "The address of a hosted artifact."],
      [<Code key="sandbox">sandbox</Code>, "What a hosted artifact may do. Scripts only, when left out."],
      [<Code key="children">children</Code>, "Shown instead while there is nothing to preview."],
    ]} /></Section>
    <Source name="artifact-frame" />
  </Doc>;
}
