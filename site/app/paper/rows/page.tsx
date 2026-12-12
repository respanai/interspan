import { Code, Rows, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Rows" };

const ITEMS = [
  { href: "#rows", lead: "Dec 2, 2026", title: "Span-03: real-time perception with memory", trail: "Research" },
  { href: "#rows", lead: "Nov 18, 2026", title: "How we trace every request through the gateway", trail: "Engineering" },
  { href: "#rows", lead: "Oct 30, 2026", title: "Why a camera should answer questions", trail: "Company" },
];

export default function Page() {
  return (
    <Doc path="/paper/rows/" name="Rows" lead="A list of things to open, one per ruled line: posts, roles, documents. The whole line is the link.">
      <Section name="Rows">
        <Example
          stack
          code={`<Rows
  items={[
    { href: "/blog/span-03", lead: "Dec 2, 2026", title: "Span-03: real-time perception with memory", trail: "Research" },
    { href: "/blog/tracing", lead: "Nov 18, 2026", title: "How we trace every request through the gateway", trail: "Engineering" },
  ]}
/>`}
        >
          <Rows items={ITEMS} />
        </Example>
        <Text size="body">The lead is a fixed column, so titles start on one edge. On a phone the title takes its own line under the lead and trail.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>href</Code>, "Where the line goes.", "Required"],
            [<Code key="2" copy>title</Code>, "What it is.", "Required"],
            [<Code key="3" copy>lead</Code>, "A date or a number, before the title.", ""],
            [<Code key="4" copy>trail</Code>, "A category or a place, at the end.", ""],
          ]}
        />
      </Section>
      <Source name="rows" />
    </Doc>
  );
}
