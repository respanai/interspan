import { Code, Table, Text, type ColorName } from "interspan/pages";
import { color, toHex } from "interspan/pages/tokens";
import { Doc, Section, Swatch } from "@/components/doc";

export const metadata = { title: "Color" };

const SURFACE: ColorName[] = ["paper", "wash", "line", "ink", "ink-soft", "ink-faint", "on-ink", "ink-hover", "wash-hover", "ink-press", "wash-press", "focus", "select"];
const MEANING: ColorName[] = ["error", "warning", "success"];
const rows = (names: ColorName[]) =>
  names.map((n) => [
    <Swatch key={n} name={n} />,
    <Code key="c" copy={`var(--interspan-color-${n})`}>{n}</Code>,
    <Code key="o" copy>{color[n].value}</Code>,
    <Code key="h" copy>{toHex(color[n])}</Code>,
    color[n].use,
  ]);
const columns = [{ name: "", narrow: true }, { name: "Token", narrow: true }, { name: "OKLCH", nowrap: true }, { name: "Hex", narrow: true }, { name: "Use" }];

export default function Page() {
  return (
    <Doc path="/pages/color/" name="Color" lead="Paper and ink, written in OKLCH. A color appears only where it means something.">
      <Section name="Paper and ink">
        <Table columns={columns} rows={rows(SURFACE)} />
      </Section>
      <Section name="In CSS">
        <Text size="body">
          Click any token or value to copy it. A token copies as its variable, <Code copy>var(--interspan-color-ink-soft)</Code>. A component names the token, never the value.
        </Text>
      </Section>
      <Section name="Meaning">
        <Table columns={columns} rows={rows(MEANING)} />
      </Section>
    </Doc>
  );
}
