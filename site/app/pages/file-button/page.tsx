import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="icon" copy>icon</Code>, "Show only the icon. The button text remains the accessible name.", "None"],
            [
              <Code key="0" copy>
                size, variant
              </Code>,
              "As Button, without bracket. size is small when left out",
              "variant required",
            ],
            [
              <Code key="1" copy>
                accept
              </Code>,
              "Kinds of file",
              "Required",
            ],
            [
              <Code key="2" copy>
                multiple
              </Code>,
              "true",
              "false",
            ],
            [
              <Code key="3" copy>
                disabled
              </Code>,
              "true",
              "false",
            ],
            [
              <Code key="4" copy>
                onFiles
              </Code>,
              "The files chosen",
              "Required",
            ],
            [
              <Code key="5" copy>
                files
              </Code>,
              "The files named beside the button, when the page owns them: dropped on a Dropzone, or cleared after an upload",
              "Its own last choice",
            ],
          ]}
        />
      </Section>
      <Source name="file-button" />
    </Doc>
  );
}
