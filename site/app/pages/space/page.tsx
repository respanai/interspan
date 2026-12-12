import { Code, Table, Text } from "interspan/pages";
import { breakpoint, control, layout, size, space } from "interspan/pages/tokens";
import { Doc, Ruler, Section } from "@/components/doc";

export const metadata = { title: "Space" };

const px = (n: number) => `${n}px`;
const value = (v: string) => <Code copy>{v}</Code>;

export default function Page() {
  return (
    <Doc path="/pages/space/" name="Space" lead="One scale of eight steps. Every gap, padding and margin is one of them.">
      <Section name="Scale">
        <Text size="body">The steps are 0.5, 1, 2, 3, 5, 8, 13 and 21 units of 8px. Each token is named by its size. Click a token to copy it.</Text>
        <Table
          columns={[{ name: "" }, { name: "Token", nowrap: true }]}
          rows={space.map((n) => [<Ruler key={n} px={n} />, <Code key="c" copy={`var(--interspan-space-${n})`}>{`--interspan-space-${n}`}</Code>])}
        />
      </Section>
      <Section name="Page">
        <Text size="body">A page is four columns. Its margin, gutter and the gap between sections change with the window.</Text>
        <Table
          columns={[{ name: "Window" }, { name: "Margin", align: "end" }, { name: "Gutter", align: "end" }, { name: "Section gap", align: "end" }]}
          rows={[
            [`Desktop, ${breakpoint.desktop} and wider`, value(px(layout.desktop.margin)), value(px(layout.desktop.gutter)), value(px(layout.desktop.section))],
            [`Tablet, ${breakpoint.phone} to ${breakpoint.desktop - 1}`, value(px(layout.tablet.margin)), value(px(layout.tablet.gutter)), value(px(layout.tablet.section))],
            [`Phone, under ${breakpoint.phone}`, value(px(layout.phone.margin)), value(px(layout.phone.gutter)), value(px(layout.phone.section))],
          ]}
        />
      </Section>
      <Section name="Sizes">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Size", align: "end" }, { name: "Use" }]}
          rows={[
            [<Code key="s" copy="var(--interspan-control-small-height)">--interspan-control-small-height</Code>, value(px(control.small.height)), "Small control"],
            [<Code key="l" copy="var(--interspan-control-large-height)">--interspan-control-large-height</Code>, value(px(control.large.height)), "Large control, input"],
            ...Object.entries(size).map(([k, v]) => [<Code key={k} copy={`var(--interspan-size-${k})`}>{`--interspan-size-${k}`}</Code>, value(px(v.value)), v.use]),
          ]}
        />
      </Section>
    </Doc>
  );
}
