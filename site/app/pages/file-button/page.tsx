import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A button that opens the file picker, and names what was chosen beside it.";

export const metadata = docMetadata("FileButton", LEAD, "/pages/file-button/");

export default function Page() {
  return (
    <Doc path="/pages/file-button/" name="FileButton" lead={LEAD}>
      <Section name="Basic">
        <Example name="filebutton/basic" />
      </Section>
      <Section name="Owned by the page">
        <Example name="filebutton/owned" />
      </Section>
      <Section name="Props">
        <Props
        of="FileButton"
        rows={[
          ["icon", "Show only the icon. The button text remains the accessible name."],
          ["size, variant", "As Button, without bracket. size is small when left out", "variant required"],
          ["accept", "Kinds of file"],
          ["multiple", "true"],
          ["disabled", "true"],
          ["onFiles", "The files chosen"],
          ["files", "The files named beside the button, when the page owns them: dropped on a Dropzone, or cleared after an upload", "Its own last choice"],
          ["pending", "Its files are on their way: a ring turns in place of the words"],
        ]}
      />
      </Section>
      <Source name="file-button" />
    </Doc>
  );
}
