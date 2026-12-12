import { Code, Table } from "interspan/pages";
import { duration, ease, travel } from "interspan/pages/tokens";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";

const LEAD = "Motion only on action. Leaving is faster than arriving.";

export const metadata = docMetadata("Motion", LEAD, "/pages/motion/");

const token = (name: string) => <Code copy={`var(--interspan-${name})`}>{name}</Code>;
const value = (v: string) => <Code copy>{v}</Code>;

export default function Page() {
  return (
    <Doc path="/pages/motion/" name="Motion" lead={LEAD}>
      <Section name="Arrive and leave">
        <Example name="dialog/basic" />
      </Section>
      <Section name="Along a row">
        <Example name="motion/row" />
      </Section>
      <Section name="Open">
        <Example name="accordion/basic" />
      </Section>
      <Section name="Press">
        <Example name="motion/press" />
      </Section>
      <Section name="Tokens">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Value" }, { name: "Use" }]}
          rows={[
            ...Object.entries(duration).map(([k, v]) => [token(`duration-${k}`), value(`${v.value}ms`), v.use]),
            ...Object.entries(ease).map(([k, v]) => [token(`ease-${k}`), value(v.value), v.use]),
            [token("travel"), value(`${travel.value}px`), travel.use],
          ]}
        />
      </Section>
    </Doc>
  );
}
