import { Code, Table, Text, type TextSize, type TextTone, type FontName } from "interspan/pages";
import { color, font, unit } from "interspan/pages/tokens";
import { Doc, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { MonoTypeface, Pairing, Typeface } from "@/components/typeface";

const SIZES: TextSize[] = ["display", "title", "heading", "lead", "reading", "body", "small", "label", "overline"];

const LEAD = `Inter and Respan Mono. ${SIZES.length} sizes, two weights, a third for unread.`;

export const metadata = docMetadata("Type", LEAD, "/pages/type/");

const STEPPED: FontName[] = ["display", "title", "heading", "lead"];
const ALL: FontName[] = [...SIZES, "code"];
const SAMPLE: Record<TextSize, string> = {
  display: "Quiet type",
  title: "Quiet type",
  heading: "Quiet type",
  lead: "Quiet type, set with care",
  reading: "Quiet type, set with care",
  body: "Quiet type, set with care",
  small: "Quiet type, set with care",
  label: "Quiet type, set with care",
  overline: "Section",
};
const TONES: [TextTone, "text" | "text-secondary" | "text-tertiary" | "text-quaternary" | "error" | "warning" | "success"][] = [
  ["primary", "text"],
  ["secondary", "text-secondary"],
  ["tertiary", "text-tertiary"],
  ["quaternary", "text-quaternary"],
  ["error", "error"],
  ["warning", "warning"],
  ["success", "success"],
];
const track = (n: number) => (n === 0 ? "0" : `${n}em`);

export default function Page() {
  return (
    <Doc path="/pages/type/" name="Type" lead={LEAD}>
      <Section name="Typefaces">
        <Typeface name="Inter" family="sans" download={{ label: "Download", href: "https://rsms.me/inter/download/" }} />
        <MonoTypeface />
        <Text size="label" tone="secondary">
          Respan Mono is based on Roboto Mono. Both typefaces are under the SIL Open Font License, not MIT.
        </Text>
      </Section>
      <Section name="Together">
        <Pairing />
      </Section>
      <Section name="Sizes">
        <Table
          columns={[{ name: "Name", nowrap: true }, { name: "Sample" }, { name: "Size / line", align: "end" }]}
          rows={SIZES.map((s) => [
            <Code key="n" copy={`var(--interspan-font-${s})`}>{s}</Code>,
            <Text key={s} as="span" size={s}>
              {SAMPLE[s]}
            </Text>,
            `${font[s].desktop[0]} / ${font[s].desktop[1]}`,
          ])}
        />
      </Section>
      <Section name="Tones">
        <Table
          columns={[{ name: "Tone", nowrap: true }, { name: "Sample" }, { name: "Use" }]}
          rows={TONES.map(([tone, token]) => [
            <Code key="n" copy={`tone="${tone}"`}>{tone}</Code>,
            <Text key="s" as="span" size="body" tone={tone}>
              {SAMPLE.body}
            </Text>,
            color[token].use,
          ])}
        />
      </Section>
      <Section name="By window">
        <Table
          columns={[{ name: "Name" }, { name: "Least", align: "end" }, { name: "1440", align: "end" }, { name: "1920", align: "end" }, { name: "Under 1100", align: "end" }]}
          rows={SIZES.map((s) => [
            <Code key="n" copy={`var(--interspan-font-${s})`}>{s}</Code>,
            String(font[s].floor),
            String(font[s].desktop[0]),
            String(Math.min((font[s] as { cap?: number }).cap ?? Infinity, Math.max(font[s].floor, (font[s].desktop[0] / unit.value) * unit.max))),
            String(font[s].touch),
          ])}
        />
      </Section>
      <Section name="Tokens">
        <Table
          columns={[{ name: "Name", nowrap: true }, { name: "Use" }, { name: "Weight", align: "end" }, { name: "Spacing", align: "end" }]}
          rows={ALL.map((s) => [<Code key="n" copy={`var(--interspan-font-${s})`}>{s}</Code>, font[s].use, String(font[s].weight), track(font[s].tracking)])}
        />
      </Section>
      <Source name="text" />
    </Doc>
  );
}
