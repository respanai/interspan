import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="0" copy>
                label
              </Code>,
              "What happens on a drop",
              "Required",
            ],
            [
              <Code key="1" copy>
                onFiles
              </Code>,
              "The files dropped",
              "Required",
            ],
            [
              <Code key="2" copy>
                children
              </Code>,
              "The area",
              "Required",
            ],
          ]}
        />
      </Section>
      <Source name="dropzone" />
    </Doc>
  );
}
