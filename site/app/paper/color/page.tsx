import { Code, Table, Text, type ColorName } from "@respan/paper";
import { color } from "@respan/paper/tokens";
import { Doc, Section, Swatch } from "@/components/doc";

export const metadata = { title: "Color" };

const SURFACE: ColorName[] = ["paper", "ink", "gray", "mute", "line", "wash", "ink-hover", "wash-hover", "on"];
const MEANING: ColorName[] = ["bad", "warn", "good", "focus"];
const rows = (names: ColorName[]) =>
  names.map((n) => [<Swatch key={n} name={n} />, <Code key="c">{`--paper-${n}`}</Code>, color[n].value, color[n].use]);
const columns = [{ name: "", fit: true }, { name: "Token", nowrap: true }, { name: "Value", tone: "gray" as const }, { name: "Use" }];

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
