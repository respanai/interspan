import { Code, Table, Text, type ColorName } from "@respan/paper";
import { color } from "@respan/paper/tokens";
import { Doc, Section, Swatch } from "@/components/doc";

export const metadata = { title: "Color" };

const SURFACE: ColorName[] = ["paper", "wash", "line", "ink", "ink-soft", "ink-faint", "on-ink", "ink-hover", "wash-hover"];
const MEANING: ColorName[] = ["error", "warning", "success", "focus"];
const rows = (names: ColorName[]) =>
  names.map((n) => [<Swatch key={n} name={n} />, <Code key="c">{`--paper-color-${n}`}</Code>, color[n].value, color[n].use]);
const columns = [{ name: "", narrow: true }, { name: "Token", nowrap: true }, { name: "Value", tone: "soft" as const }, { name: "Use" }];

export default function Page() {
  return (
    <Doc path="/paper/color/" name="Color" lead="Paper and ink. A color appears only where it means something.">
      <Section name="Paper and ink">
        <Table columns={columns} rows={rows(SURFACE)} />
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
