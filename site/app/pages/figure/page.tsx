import { Code, Figure, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Figure" };

export default function Page() {
  return (
    <Doc
      path="/pages/figure/"
      name="Figure"
      lead="A picture or a silent loop at a set shape, its caption under. Three shapes, so pictures line up across a page."
    >
      <Section name="Figure">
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
              "What it shows, for people who cannot see it.",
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
