import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>label</Code>, "What the value is.", "Required"],
            [<Code key="1" copy>min, max</Code>, "The ends of the range.", "Required"],
            [<Code key="2" copy>value, onChange</Code>, "The value, owned by the page.", "Required"],
            [<Code key="3" copy>step</Code>, "How far one move goes.", "1"],
            [<Code key="4" copy>hideLabel</Code>, "true, false", "false"],
            [<Code key="6" copy>format</Code>, "count, money, percent, duration: shows the value after the track", "None"],
            [<Code key="5" copy>disabled</Code>, "true, false", "false"],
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
