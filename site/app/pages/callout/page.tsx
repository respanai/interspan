import { Callout, Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A note beside the text, named by one word in its tone’s color.";

export const metadata = docMetadata("Callout", LEAD, "/pages/callout/");

export default function Page() {
  return (
    <Doc path="/pages/callout/" name="Callout" lead={LEAD}>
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
