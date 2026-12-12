import { Code, Quote, Table } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Quote" };

export default function Page() {
  return (
    <Doc path="/paper/quote/" name="Quote" lead="Someone’s words at lead size, who said them under. No marks, no rule, no box.">
      <Section name="Quote">
        <Example stack code={`<Quote by="Name, role at Company">We ask the camera a question and it answers.</Quote>`}>
          <Quote by="Name, role at Company">We ask the camera a question and it answers.</Quote>
        </Example>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>by</Code>, "Who said it and where they work.", "Required"],
            [<Code key="2" copy>children</Code>, "The words, without quote marks.", "Required"],
          ]}
        />
      </Section>
      <Source name="quote" />
    </Doc>
  );
}
