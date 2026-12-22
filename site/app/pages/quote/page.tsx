import { Code, Quote, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Words someone said, and who said them.";

export const metadata = docMetadata("Quote", LEAD, "/pages/quote/");

export default function Page() {
  return (
    <Doc path="/pages/quote/" name="Quote" lead={LEAD}>
      <Section name="Example">
        <Example name="quote/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="1" copy>by</Code>, "Name and company.", "Required"],
            [<Code key="2" copy>children</Code>, "The words, without quote marks.", "Required"],
          ]}
        />
      </Section>
      <Source name="quote" />
    </Doc>
  );
}
