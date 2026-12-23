import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "An area that takes dropped files.";

export const metadata = docMetadata("Dropzone", LEAD, "/pages/dropzone/");

export default function Page() {
  return (
    <Doc path="/pages/dropzone/" name="Dropzone" lead={LEAD}>
      <Section name="Upload">
        <Example name="dropzone/upload" />
      </Section>
      <Section name="Props">
        <Props
        of="Dropzone"
        rows={[
          ["label", "What happens on a drop"],
          ["onFiles", "The files dropped"],
          ["children", "The area"],
        ]}
      />
      </Section>
      <Source name="dropzone" />
    </Doc>
  );
}
