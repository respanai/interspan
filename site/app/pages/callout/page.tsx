import { Callout, Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Callout" };

export default function Page() {
  return (
    <Doc path="/pages/callout/" name="Callout" lead="A note beside the text. One word says what kind it is, in the color of its meaning. No box and no icon.">
      <Section name="Tones">
        <Example name="callout/tones" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[[<Code key="1" copy>tone</Code>, "note, warning, error, success", "Required"]]}
        />
      </Section>
      <Source name="callout" />
    </Doc>
  );
}
