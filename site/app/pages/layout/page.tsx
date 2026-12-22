import { Cell, Code, Grid, Row, Separator, Stack, Table, Text } from "interspan/pages";
import { Column, Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Four columns on a wide screen, one on a narrow one. Stack and Row set the space between things.";

export const metadata = docMetadata("Layout", LEAD, "/pages/layout/");

export default function Page() {
  return (
    <Doc path="/pages/layout/" name="Layout" lead={LEAD}>
      <Section name="Grid">
        <Example name="layout/grid" />
      </Section>
      <Section name="Views">
        <Example name="inspector/column" />
        <Text size="body">
          Under the desktop width a Grid&apos;s Cells stack. Give <Code>views</Code>, one name per Cell, and one Cell shows at a
          time there instead, picked by a switch over it. Hold it with <Code>view</Code> and <Code>onViewChange</Code> to show
          the detail once a row is chosen.
        </Text>
      </Section>
      <Section name="Stack and Row">
        <Example name="layout/stack" />
      </Section>
      <Section name="Controls">
        <Example name="layout/controls" />
      </Section>
      <Section name="Beside">
        <Example name="layout/beside" />
      </Section>
      <Section name="Named section">
        <Example name="layout/section" />
      </Section>
      <Section name="Separator">
        <Example name="layout/separator" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Component", nowrap: true }, { name: "Prop", nowrap: true }, { name: "Values", under: true }]}
          rows={[
            [
              <Code key="g" copy>
                Grid
              </Code>,
              "columns, views, view, onViewChange",
              "columns: 3, 4. views: one name per Cell, shown one at a time under the desktop width",
            ],
            [
              <Code key="s" copy>
                Separator
              </Code>,
              "label",
              "A word between two hairlines, such as \"or\" between two ways to sign in",
            ],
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
              <Code key="c" copy>
                Controls
              </Code>,
              "size",
              "small, large: every field, select and button in it takes this size",
            ],
            [
              <Code key="b" copy>
                Beside
              </Code>,
              "panel, children",
              "A figure with a panel of controls at an inspector's width beside it, down to where the figure would read under 416, then under it",
            ],
            [
              <Code key="br" copy>
                Beside
              </Code>,
              "ratio",
              "The figure's width over its height: it narrows so it never stands taller than the window under the header",
            ],
            [
              <Code key="bs" copy>
                Beside
              </Code>,
              "stacked",
              "figure-first, panel-first: which comes first once the panel drops under the figure",
            ],
            [
              <Code key="bw" copy>
                Beside
              </Code>,
              "panelWidth",
              "inspector (384) or content: how wide the panel stands at the row's end; alone on its line it takes the line",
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
