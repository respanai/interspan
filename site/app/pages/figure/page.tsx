import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A picture or a silent loop, with its caption.";

export const metadata = docMetadata("Figure", LEAD, "/pages/figure/");

export default function Page() {
  return (
    <Doc path="/pages/figure/" name="Figure" lead={LEAD}>
      <Section name="Example">
        <Example name="figure/basic" />
      </Section>
      <Section name="Video">
        <Example name="figure/video" />
      </Section>
      <Section name="Props">
        <Props
        of="Figure"
        rows={[
          ["src", "The picture.", "Required, or video"],
          ["alt", "Alt text."],
          ["ratio", "16:9, 3:2, 1:1"],
          ["video", "A short loop: no sound, no controls."],
          ["poster", "The still shown before the loop plays.", "Required with video"],
          ["priority", "Loads at once, for the first thing a page shows."],
          ["caption", "One line under the picture."],
        ]}
      />
      </Section>
      <Source name="figure" />
    </Doc>
  );
}
