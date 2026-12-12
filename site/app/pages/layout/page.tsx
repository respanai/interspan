import { Cell, Code, Grid, Row, Separator, Stack, Table } from "interspan/pages";
import { Column, Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Layout" };

export default function Page() {
  return (
    <Doc
      path="/pages/layout/"
      name="Layout"
      lead="Four columns on a wide screen, one on a narrow one. Stack and Row put the space between things, so nothing carries a margin of its own."
    >
      <Section name="Grid">
        <Example name="layout/grid" />
      </Section>
      <Section name="Stack and Row">
        <Example name="layout/stack" />
      </Section>
      <Section name="Named section">
        <Example name="layout/section" />
      </Section>
      <Section name="Separator">
        <Example name="layout/separator" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Component", nowrap: true }, { name: "Prop", nowrap: true }, { name: "Values" }]}
          rows={[
            [
              <Code key="1" copy>
                Stack
              </Code>,
              "gap",
              "4, 8, 16, 24, 40, 64, 104, 168",
            ],
            [
              <Code key="2" copy>
                Row
              </Code>,
              "gap, align, spread",
              "align: center, baseline, start",
            ],
            [
              <Code key="3" copy>
                Cell
              </Code>,
              "span, start",
              "1 to 4",
            ],
            [
              <Code key="4" copy>
                Section
              </Code>,
              "id, name",
              "name heads column 1, the part fills 2 to 4.",
            ],
          ]}
        />
      </Section>
      <Source name="layout" />
    </Doc>
  );
}
