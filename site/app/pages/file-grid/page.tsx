import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Folders and files to browse.";

export const metadata = docMetadata("FileGrid", LEAD, "/pages/file-grid/");

export default function Page() {
  return (
    <Doc path="/pages/file-grid/" name="FileGrid" lead={LEAD}>
      <Section name="A library">
        <Example name="filegrid/library" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="0" copy>
                label
              </Code>,
              "Read out",
              "Required",
            ],
            [
              <Code key="1" copy>
                items
              </Code>,
              "Each a key, name, kind (folder, image, file), src for an image and a meta line",
              "Required",
            ],
            [
              <Code key="2" copy>
                selected, onSelect
              </Code>,
              "The picked file",
              "Required",
            ],
            [
              <Code key="3" copy>
                onOpen
              </Code>,
              "A folder pressed, or a file pressed twice",
              "Required",
            ],
          ]}
        />
      </Section>
      <Source name="file-grid" />
    </Doc>
  );
}
