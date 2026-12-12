import { Code, Figure, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A picture or a silent loop in one of three shapes, its caption under.";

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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                src
              </Code>,
              "The picture.",
              "Required, or video",
            ],
            [
              <Code key="2" copy>
                alt
              </Code>,
              "Alt text.",
              "Required",
            ],
            [
              <Code key="3" copy>
                ratio
              </Code>,
              "16:9, 3:2, 1:1",
              "Required",
            ],
            [
              <Code key="5" copy>
                video
              </Code>,
              "A short loop: no sound, no controls.",
              "None",
            ],
            [
              <Code key="6" copy>
                poster
              </Code>,
              "The still shown before the loop plays.",
              "Required with video",
            ],
            [
              <Code key="7" copy>
                priority
              </Code>,
              "Loads at once, for the first thing a page shows.",
              "false",
            ],
            [
              <Code key="4" copy>
                caption
              </Code>,
              "One line under the picture.",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="figure" />
    </Doc>
  );
}
