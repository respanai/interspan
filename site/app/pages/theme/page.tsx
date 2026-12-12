import { Code, Table, Text, Theme, type ColorName } from "interspan/pages";
import { color, colorDark } from "interspan/pages/tokens";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Theme" };

const names = Object.keys(color) as ColorName[];

export default function Page() {
  return (
    <Doc path="/pages/theme/" name="Theme" lead="Light and dark. A theme changes the colors and nothing else.">
      <Section name="Dark">
        <Example name="theme/dark" />
        <Text size="body">
          A whole page takes a theme with <Code copy>theme</Code> on Page. A part of a page takes one with Theme.
        </Text>
      </Section>
      <Section name="Values">
        <Table
          columns={[{ name: "Token", nowrap: true }, { name: "Light", tone: "soft", nowrap: true }, { name: "Dark", tone: "soft", nowrap: true }]}
          rows={names.map((n) => [
            <Code key={n} copy={`var(--interspan-color-${n})`}>{n}</Code>,
            <Code key="l" copy>{color[n].value}</Code>,
            <Code key="d" copy>{colorDark[n].value}</Code>,
          ])}
        />
      </Section>
      <Source name="theme" />
    </Doc>
  );
}
