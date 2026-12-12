import { Code, Table, Text } from "@respan/paper";
import { breakpoint, control, layout, duration, size, space } from "@respan/paper/tokens";
import { Doc, Ruler, Section } from "@/components/doc";

export const metadata = { title: "Space" };

const px = (n: number) => `${n}px`;
const value = (v: string) => <Code copy>{v}</Code>;

export default function Page() {
  return (
    <Doc path="/paper/space/" name="Space" lead="One scale of eight steps. Every gap, padding and margin is one of them.">
      <Section name="Scale">
        <Text size="body">The steps are 0.5, 1, 2, 3, 5, 8, 13 and 21 units of 8px. Each token is named by its size. Click a token to copy it.</Text>
        <Table
          columns={[{ name: "" }, { name: "Token", nowrap: true }]}
          rows={space.map((n) => [<Ruler key={n} px={n} />, <Code key="c" copy={`var(--paper-space-${n})`}>{`--paper-space-${n}`}</Code>])}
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
            [<Code key="s" copy="var(--paper-control-small-height)">--paper-control-small-height</Code>, value(px(control.small.height)), "Small control"],
            [<Code key="l" copy="var(--paper-control-large-height)">--paper-control-large-height</Code>, value(px(control.large.height)), "Large control, input"],
            ...Object.entries(size).map(([k, v]) => [<Code key={k} copy={`var(--paper-size-${k})`}>{`--paper-size-${k}`}</Code>, value(px(v.value)), v.use]),
          ]}
        />
      </Section>
      <Section name="Motion">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Time", align: "end" }, { name: "Use" }]}
          rows={Object.entries(duration).map(([k, v]) => [<Code key={k} copy={`var(--paper-duration-${k})`}>{`--paper-duration-${k}`}</Code>, value(`${v.value}ms`), v.use])}
        />
        <Text size="body">Nothing moves up or down under a pointer or a press. Nothing moves for decoration.</Text>
      </Section>
    </Doc>
  );
}
