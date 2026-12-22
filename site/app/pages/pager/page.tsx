import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Pager" };

export default function Page() {
  return (
    <Doc path="/pages/pager/" name="Pager" lead="The page before and the page after, at the end of a page in a series.">
      <Section name="Pager">
        <Example name="pager/basic" />
      </Section>
      <Section name="Next only">
        <Example name="pager/next" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>previous</Code>, "href, title. One of the two is needed.", "None"],
            [<Code key="1" copy>next</Code>, "href, title", "None"],
          ]}
        />
      </Section>
      <Source name="pager" />
    </Doc>
  );
}
