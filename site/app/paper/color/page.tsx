import { Code, Table, Text, type ColorName } from "@respan/paper";
import { color, toHex } from "@respan/paper/tokens";
import { Doc, Section, Swatch } from "@/components/doc";

export const metadata = { title: "Color" };

const SURFACE: ColorName[] = ["paper", "wash", "line", "ink", "ink-soft", "ink-faint", "on-ink", "ink-hover", "wash-hover"];
const MEANING: ColorName[] = ["error", "warning", "success", "focus"];
const rows = (names: ColorName[]) =>
  names.map((n) => [
    <Swatch key={n} name={n} />,
    <Code key="c" copy={`var(--paper-color-${n})`}>{n}</Code>,
    <Code key="o" copy>{color[n].value}</Code>,
    <Code key="h" copy>{toHex(color[n])}</Code>,
    color[n].use,
  ]);
const columns = [{ name: "", narrow: true }, { name: "Token", nowrap: true }, { name: "OKLCH", nowrap: true }, { name: "Hex", tone: "soft" as const, narrow: true }, { name: "Use" }];

export default function Page() {
  return (
    <Doc path="/paper/color/" name="Color" lead="Paper and ink, written in OKLCH. A color appears only where it means something.">
      <Section name="Paper and ink">
        <Table columns={columns} rows={rows(SURFACE)} />
      </Section>
      <Section name="In CSS">
        <Text size="body">
          Click any token or value to copy it. A token copies as its variable, <Code copy>var(--paper-color-ink-soft)</Code>. A component names the token, never the value.
        </Text>
      </Section>
      <Section name="Why OKLCH">
        <Text size="body">
          OKLCH writes a color as lightness, chroma and hue, and its lightness matches what the eye sees. So every gray
          shares one hue and steps in lightness only, error, success and focus share one lightness, warning sits lighter so it stays orange, and a hover is one
          fixed step. The build fails if a color cannot be shown on an sRGB screen or if text drops under 4.5 to 1 on
          its ground. Hex is listed for tools that cannot read OKLCH.
        </Text>
      </Section>
      <Section name="Meaning">
        <Table columns={columns} rows={rows(MEANING)} />
        <Text size="body">
          These four are the only colors on a page. They mark a state and never decorate. Type is white only on ink and on
          footage.
        </Text>
      </Section>
    </Doc>
  );
}
