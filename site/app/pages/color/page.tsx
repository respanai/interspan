import { Code, Table, type ColorName } from "interspan/pages";
import { color, colorDark, toHex } from "interspan/pages/tokens";
import { Doc, Section, Swatch } from "@/components/doc";
import { ByMode } from "@/components/by-mode";
import { docMetadata } from "@/components/meta";

const LEAD = "Paper and ink, written in OKLCH. A color appears only where it means something.";

export const metadata = docMetadata("Color", LEAD, "/pages/color/");

const SURFACE: ColorName[] = [
  "paper",
  "wash",
  "line",
  "ink",
  "ink-soft",
  "ink-muted",
  "ink-faint",
  "on-ink",
  "ink-hover",
  "wash-hover",
  "ink-press",
  "wash-press",
  "focus",
  "select",
];
const MEANING: ColorName[] = ["error", "warning", "success"];
const rows = (names: ColorName[]) =>
  names.map((n) => [
    <Swatch key={n} name={n} />,
    <Code key="c" copy={`var(--interspan-color-${n})`}>
      {n}
    </Code>,
    <ByMode
      key="o"
      light={<Code copy>{color[n].value}</Code>}
      dark={<Code copy>{colorDark[n].value}</Code>}
    />,
    <ByMode
      key="h"
      light={<Code copy>{toHex(color[n])}</Code>}
      dark={<Code copy>{toHex(colorDark[n])}</Code>}
    />,
    color[n].use,
  ]);
const columns = [
  { name: "", narrow: true },
  { name: "Token", narrow: true },
  { name: "OKLCH", nowrap: true },
  { name: "Hex", narrow: true },
  { name: "Use" },
];

export default function Page() {
  return (
    <Doc path="/pages/color/" name="Color" lead={LEAD}>
      <Section name="Paper and ink">
        <Table columns={columns} rows={rows(SURFACE)} />
      </Section>
      <Section name="Meaning">
        <Table columns={columns} rows={rows(MEANING)} />
      </Section>
    </Doc>
  );
}
