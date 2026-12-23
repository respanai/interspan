import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A page, report or prototype an agent made, shown in a sandbox.";
export const metadata = docMetadata("ArtifactFrame", LEAD, "/pages/artifact-frame/");

export default function Page() {
  return <Doc path="/pages/artifact-frame/" name="ArtifactFrame" lead={LEAD} wide>
    <Section name="Preview"><Example name="artifactframe/basic" /></Section>
    <Section name="Props"><Props
        of="ArtifactFrame"
        rows={[
          ["title", "Names the frame for a screen reader."],
          ["srcDoc", "An inline document. It never runs scripts."],
          ["src", "The address of a hosted artifact."],
          ["sandbox", "What a hosted artifact may do. Scripts only, when left out."],
          ["children", "Shown instead while there is nothing to preview."],
        ]}
      /></Section>
    <Source name="artifact-frame" />
  </Doc>;
}
