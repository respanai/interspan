import { Code, Table, Text } from "@respan/paper";
import { breakpoint, control, layout, motion, size, space } from "@respan/paper/tokens";
import { Doc, Ruler, Section } from "@/components/doc";

export const metadata = { title: "Space" };

const STEP = [0.5, 1, 2, 3, 5, 8, 13, 21];
const px = (n: number) => `${n}px`;

export default function Page() {
  return (
    <Doc path="/paper/space/" name="Space" lead="One scale of eight steps. Every gap, padding and margin is one of them.">
      <Section name="Scale">
        <Table
          columns={[{ name: "", fit: true }, { name: "Token", nowrap: true }, { name: "Size", align: "end" }, { name: "Units of 8", align: "end", tone: "gray" }]}
          rows={space.map((n, i) => [<Ruler key={n} px={n} />, <Code key="c">{`--paper-space-${n}`}</Code>, px(n), String(STEP[i])])}
        />
      </Section>
      <Section name="Page">
        <Text size="body">A page is four columns. Its margin, gutter and the gap between sections change with the window.</Text>
        <Table
          columns={[{ name: "Window" }, { name: "Margin", align: "end" }, { name: "Gutter", align: "end" }, { name: "Section gap", align: "end" }]}
          rows={[
            [`Desktop, ${breakpoint.desk} and wider`, px(layout.desk.margin), px(layout.desk.gutter), px(layout.desk.section)],
            [`Tablet, ${breakpoint.phone} to ${breakpoint.desk - 1}`, px(layout.tablet.margin), px(layout.tablet.gutter), px(layout.tablet.section)],
            [`Phone, under ${breakpoint.phone}`, px(layout.phone.margin), px(layout.phone.gutter), px(layout.phone.section)],
          ]}
        />
      </Section>
      <Section name="Sizes">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Size", align: "end" }, { name: "Use" }]}
          rows={[
            [<Code key="s">--paper-control-small</Code>, px(control.small.height), "Small button"],
            [<Code key="l">--paper-control-large</Code>, px(control.large.height), "Large button"],
            ...Object.entries(size).map(([k, v]) => [<Code key={k}>{`--paper-${k}`}</Code>, px(v.value), v.use]),
          ]}
        />
      </Section>
      <Section name="Motion">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Time", align: "end" }, { name: "Use" }]}
          rows={Object.entries(motion).map(([k, v]) => [<Code key={k}>{`--paper-${k}`}</Code>, `${v.value}ms`, v.use])}
        />
        <Text size="body">Nothing moves up or down under a pointer or a press. Nothing moves for decoration.</Text>
      </Section>
    </Doc>
  );
}
