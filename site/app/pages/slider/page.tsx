import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A value along a range, set by dragging.";

export const metadata = docMetadata("Slider", LEAD, "/pages/slider/");

export default function Page() {
  return (
    <Doc path="/pages/slider/" name="Slider" lead={LEAD}>
      <Section name="Slider">
        <Example name="slider/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="Slider"
        rows={[
          ["label", "What the value is."],
          ["min, max", "The ends of the range."],
          ["value, onChange", "The value, owned by the page."],
          ["step", "How far one move goes.", "1"],
          ["hideLabel", "true, false"],
          ["format", "count, money, percent, duration: shows the value after the track"],
          ["disabled", "true, false"],
        ]}
      />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[
            ["Arrow keys", "Move one step."],
            ["Home, End", "Go to either end."],
          ]}
        />
      </Section>
      <Source name="slider" />
    </Doc>
  );
}
