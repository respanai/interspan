import { Code, Table, Text } from "@respan/paper";
import { breakpoint, control, layout, duration, size, space } from "@respan/paper/tokens";
import { Doc, Ruler, Section } from "@/components/doc";

export const metadata = { title: "Space" };

const px = (n: number) => `${n}px`;

export default function Page() {
  return (
    <Doc path="/paper/space/" name="Space" lead="One scale of eight steps. Every gap, padding and margin is one of them.">
      <Section name="Scale">
        <Text size="body">The steps are 0.5, 1, 2, 3, 5, 8, 13 and 21 units of 8px. Each token is named by its size.</Text>
        <Table
          columns={[{ name: "" }, { name: "Token", nowrap: true }]}
          rows={space.map((n) => [<Ruler key={n} px={n} />, <Code key="c">{`--paper-space-${n}`}</Code>])}
        />
      </Section>
      <Section name="Page">
        <Text size="body">A page is four columns. Its margin, gutter and the gap between sections change with the window.</Text>
        <Table
          columns={[{ name: "Window" }, { name: "Margin", align: "end" }, { name: "Gutter", align: "end" }, { name: "Section gap", align: "end" }]}
          rows={[
            [`Desktop, ${breakpoint.desktop} and wider`, px(layout.desktop.margin), px(layout.desktop.gutter), px(layout.desktop.section)],
            [`Tablet, ${breakpoint.phone} to ${breakpoint.desktop - 1}`, px(layout.tablet.margin), px(layout.tablet.gutter), px(layout.tablet.section)],
            [`Phone, under ${breakpoint.phone}`, px(layout.phone.margin), px(layout.phone.gutter), px(layout.phone.section)],
          ]}
        />
      </Section>
      <Section name="Sizes">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Size", align: "end" }, { name: "Use" }]}
          rows={[
            [<Code key="s">--paper-control-small-height</Code>, px(control.small.height), "Small control"],
            [<Code key="l">--paper-control-large-height</Code>, px(control.large.height), "Large control, input"],
            ...Object.entries(size).map(([k, v]) => [<Code key={k}>{`--paper-size-${k}`}</Code>, px(v.value), v.use]),
          ]}
        />
      </Section>
      <Section name="Motion">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Time", align: "end" }, { name: "Use" }]}
          rows={Object.entries(duration).map(([k, v]) => [<Code key={k}>{`--paper-duration-${k}`}</Code>, `${v.value}ms`, v.use])}
        />
        <Text size="body">Nothing moves up or down under a pointer or a press. Nothing moves for decoration.</Text>
      </Section>
    </Doc>
  );
}
