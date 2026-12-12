import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Tiles" };

export default function Page() {
  return (
    <Doc path="/pages/tiles/" name="Tiles" lead="Pictures that open something, each over its title. Two to four to a row, one on a phone.">
      <Section name="Tiles">
        <Example name="tiles/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="0" copy>items</Code>, "href, src, title, meta", "Required"],
            [<Code key="1" copy>columns</Code>, "2, 3, 4", "Required"],
            [<Code key="2" copy>ratio</Code>, "16:9, 3:2, 1:1", "Required"],
          ]}
        />
      </Section>
      <Source name="tiles" />
    </Doc>
  );
}
