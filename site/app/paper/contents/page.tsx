import { Code, Contents, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Contents" };

export default function Page() {
  return (
    <Doc path="/paper/contents/" name="Contents" lead="The parts of the page you are reading, as links to them. Small, soft, no numbers.">
      <Section name="Contents">
        <Example
          stack
          code={`<Contents
  items={[
    { name: "How it works", href: "#how-it-works" },
    { name: "Results", href: "#results" },
    { name: "Get access", href: "#get-access" },
  ]}
/>`}
        >
          <Contents
            items={[
              { name: "How it works", href: "#contents" },
              { name: "Results", href: "#contents" },
              { name: "Get access", href: "#contents" },
            ]}
          />
        </Example>
        <Text size="body">Put it beside a long post or over a legal document. A page with fewer than three parts does not need one.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[[<Code key="1" copy>items</Code>, "A name and an anchor for each part.", "Required"]]}
        />
      </Section>
      <Source name="contents" />
    </Doc>
  );
}
