import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Folders and files to browse.";

export const metadata = docMetadata("FileGrid", LEAD, "/pages/file-grid/");

export default function Page() {
  return (
    <Doc path="/pages/file-grid/" name="FileGrid" lead={LEAD} wide>
      <Section name="A library">
        <Example name="filegrid/library" />
      </Section>
      <Section name="Props">
        <Props
        of="FileGrid"
        rows={[
          ["label", "Read out"],
          ["items", "Each a key, name, kind (folder, image, file), src for an image and a meta line"],
          ["selected, onSelect", "The picked file"],
          ["onOpen", "A folder pressed, or a file pressed twice"],
        ]}
      />
      </Section>
      <Source name="file-grid" />
    </Doc>
  );
}
