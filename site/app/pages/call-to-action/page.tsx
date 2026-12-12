import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "CallToAction" };

export default function Page() {
  return (
    <Doc path="/pages/call-to-action/" name="CallToAction" lead="The close of a page or a post: one line and one action, between two hairlines.">
      <Section name="In Prose">
        <Example name="calltoaction/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="0" copy>text</Code>, "One line.", "Required"],
            [<Code key="1" copy>action</Code>, "What the button does.", "Required"],
            [<Code key="2" copy>href</Code>, "Where it goes.", "Required"],
          ]}
        />
      </Section>
      <Source name="call-to-action" />
    </Doc>
  );
}
