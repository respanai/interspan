import { Code, Table } from "interspan/pages";
import { breakpoint, control, layout, size, space, unit } from "interspan/pages/tokens";
import { Doc, Ruler, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";

const LEAD = "One scale of eight steps. Every gap, padding and margin is one of them.";

export const metadata = docMetadata("Space", LEAD, "/pages/space/");

const px = (n: number) => `${n}px`;
const value = (v: string) => <Code copy>{v}</Code>;

export default function Page() {
  return (
    <Doc path="/pages/space/" name="Space" lead={LEAD}>
      <Section name="Scale">
        <Table
          columns={[{ name: "Length", hideName: true }, { name: "Token", nowrap: true }]}
          rows={space.map((n) => [
            <Ruler key={n} px={n} />,
            <Code key="c" copy={`var(--interspan-space-${n})`}>{`space-${n}`}</Code>,
          ])}
        />
      </Section>
      <Section name="Unit">
        <Table
          columns={[{ name: "Window" }, { name: "Unit", align: "end" }]}
          rows={[
            [`${breakpoint.desktop} and wider`, <Code key="u" copy="var(--interspan-unit)">{`clamp(${unit.min}px, ${unit.vw}vw, ${unit.max}px)`}</Code>],
            ["1440", value(px(unit.value))],
            [`${Math.round(unit.max / (unit.vw / 100))} and wider`, value(px(unit.max))],
            [`Under ${breakpoint.desktop}`, value(px(unit.touch))],
          ]}
        />
      </Section>
      <Section name="Page">
        <Table
          columns={[
            { name: "Window" },
            { name: "Margin", align: "end" },
            { name: "Gutter", align: "end" },
            { name: "Section gap", align: "end" },
          ]}
          rows={[
            [
              `Desktop, at 1440`,
              value(px(layout.desktop.margin)),
              value(px(layout.desktop.gutter)),
              value(px(layout.desktop.section)),
            ],
            [
              `Tablet, ${breakpoint.phone} to ${breakpoint.desktop - 1}`,
              value(px(layout.tablet.margin)),
              value(px(layout.tablet.gutter)),
              value(px(layout.tablet.section)),
            ],
            [
              `Phone, under ${breakpoint.phone}`,
              value(px(layout.phone.margin)),
              value(px(layout.phone.gutter)),
              value(px(layout.phone.section)),
            ],
          ]}
        />
      </Section>
      <Section name="Sizes">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Size", align: "end" }, { name: "Use" }]}
          rows={[
            [
              <Code key="s" copy="var(--interspan-control-small-height)">
                control-small-height
              </Code>,
              value(px(control.small.height)),
              "Small control",
            ],
            [
              <Code key="l" copy="var(--interspan-control-large-height)">
                control-large-height
              </Code>,
              value(px(control.large.height)),
              "Large control, input",
            ],
            ...Object.entries(size).map(([k, v]) => [
              <Code key={k} copy={`var(--interspan-size-${k})`}>{`size-${k}`}</Code>,
              value(px(v.value)),
              v.use,
            ]),
          ]}
        />
      </Section>
    </Doc>
  );
}
