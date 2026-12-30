import { Code, Table, type ColorName } from "interspan/pages";
import { color, colorDark, toHex, type PaletteName, type RoleName } from "interspan/pages/tokens";
import { Doc, Section, Swatch } from "@/components/doc";
import { ByMode } from "@/components/by-mode";
import { docMetadata } from "@/components/meta";

const LEAD = "Nine grays, black and white, eight hues. A color appears only where it means something.";

export const metadata = docMetadata("Color", LEAD, "/pages/color/");

// Grays, then hues, then the providers' own colors, then an honor's plate.
const PALETTE: PaletteName[] = [
  ...(["gray-1", "gray-2", "gray-3", "gray-4", "gray-5", "gray-6", "gray-7", "gray-8", "gray-9", "black", "white"] as const),
  ...(["red", "orange", "green", "blue", "teal", "purple", "pink", "brown"] as const),
  ...(["provider-anthropic", "provider-google", "provider-mistral", "provider-meta", "provider-deepseek"] as const),
  ...(["honor-1", "honor-2", "honor-3", "honor-ground", "honor-ink"] as const),
];

// Backgrounds, text, borders and focus, meaning, series.
const ROLES: RoleName[] = [
  ...(["bg", "bg-subtle", "bg-subtle-hover", "bg-subtle-pressed", "bg-raised", "bg-raised-hover", "bg-inverse", "bg-inverse-hover", "bg-inverse-pressed", "bg-selected", "bg-overlay"] as const),
  ...(["text", "text-secondary", "text-tertiary", "text-quaternary", "text-inverse"] as const),
  ...(["border", "border-strong", "border-raised", "focus", "focus-ring", "shadow"] as const),
  ...(["error", "error-hover", "error-pressed", "warning", "success"] as const),
  ...(["series-1", "series-2", "series-3", "series-4", "series-5"] as const),
];

const token = (n: ColorName) => (
  <Code key="t" copy={`var(--interspan-color-${n})`}>
    {n}
  </Code>
);

const paletteRows = (names: PaletteName[]) =>
  names.map((n) => [
    <Swatch key={n} name={n} />,
    token(n),
    <ByMode key="o" light={<Code copy>{color[n].value}</Code>} dark={<Code copy>{colorDark[n].value}</Code>} />,
    <ByMode key="h" light={<Code copy>{toHex(color[n])}</Code>} dark={<Code copy>{toHex(colorDark[n])}</Code>} />,
    color[n].use,
  ]);

const roleRows = (names: RoleName[]) =>
  names.map((n) => [
    <Swatch key={n} name={n} />,
    token(n),
    <ByMode key="r" light={<Code>{color[n].ref ?? n}</Code>} dark={<Code>{colorDark[n].ref ?? n}</Code>} />,
    color[n].use,
  ]);

const paletteColumns = [
  { name: "Swatch", hideName: true, narrow: true },
  { name: "Token", narrow: true, nowrap: true },
  { name: "OKLCH", nowrap: true },
  { name: "Hex", narrow: true, nowrap: true },
  { name: "Use" },
];
const roleColumns = [
  { name: "Swatch", hideName: true, narrow: true },
  { name: "Token", narrow: true, nowrap: true },
  { name: "From", narrow: true, nowrap: true },
  { name: "Use" },
];

export default function Page() {
  return (
    <Doc path="/pages/color/" name="Color" lead={LEAD}>
      <Section name="Palette">
        <Table columns={paletteColumns} rows={paletteRows(PALETTE)} />
      </Section>
      <Section name="Roles">
        <Table columns={roleColumns} rows={roleRows(ROLES)} />
      </Section>
    </Doc>
  );
}
