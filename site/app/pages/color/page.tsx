import { Code, Table, type ColorName } from "interspan/pages";
import { color, colorDark, toHex } from "interspan/pages/tokens";
import { Doc, Section, Swatch } from "@/components/doc";
import { ByMode } from "@/components/by-mode";
import { docMetadata } from "@/components/meta";

const LEAD = "Named by role: background, text, border. Written in OKLCH. A color appears only where it means something.";

export const metadata = docMetadata("Color", LEAD, "/pages/color/");

const GROUPS: { name: string; names: ColorName[] }[] = [
  {
    name: "Backgrounds",
    names: ["bg", "bg-subtle", "bg-subtle-hover", "bg-subtle-pressed", "bg-raised", "bg-raised-hover", "bg-inverse", "bg-inverse-hover", "bg-inverse-pressed", "bg-selected", "bg-overlay"],
  },
  { name: "Text", names: ["text", "text-secondary", "text-tertiary", "text-quaternary", "text-inverse"] },
  { name: "Borders and focus", names: ["border", "border-strong", "border-raised", "focus", "shadow"] },
  { name: "Video", names: ["bg-media", "bg-media-overlay", "bg-media-track", "text-on-media", "text-on-media-secondary"] },
  { name: "Meaning", names: ["error", "error-hover", "error-pressed", "warning", "success"] },
];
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
  { name: "Token", narrow: true, nowrap: true },
  { name: "OKLCH", nowrap: true },
  { name: "Hex", narrow: true },
  { name: "Use" },
];

export default function Page() {
  return (
    <Doc path="/pages/color/" name="Color" lead={LEAD}>
      {GROUPS.map((g) => (
        <Section key={g.name} name={g.name}>
          <Table columns={columns} rows={rows(g.names)} />
        </Section>
      ))}
    </Doc>
  );
}
