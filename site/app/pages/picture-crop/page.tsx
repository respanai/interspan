import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "The part of a picture that shows, set by dragging.";

export const metadata = docMetadata("PictureCrop", LEAD, "/pages/picture-crop/");

export default function Page() {
  return (
    <Doc path="/pages/picture-crop/" name="PictureCrop" lead={LEAD}>
      <Section name="Crop">
        <Example name="picturecrop/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="PictureCrop"
        rows={[
          ["label", "What the picture is."],
          ["src", "The picture."],
          ["onChange", "The square that shows, in the picture's own pixels. Also runs with the first one."],
        ]}
      />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Arrow keys", "Move the picture a little."],
            ["Shift + Arrow keys", "Move it further."],
          ]}
        />
      </Section>
      <Source name="picture-crop" />
    </Doc>
  );
}
