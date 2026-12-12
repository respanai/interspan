import { Code, Table, Text, type TextSize, type FontName } from "@respan/paper";
import { font } from "@respan/paper/tokens";
import { Doc, Section } from "@/components/doc";
import { Source } from "@/components/source";
import { Pairing, Typeface } from "@/components/typeface";

export const metadata = { title: "Type" };

const SIZES: TextSize[] = ["display", "title", "heading", "lead", "body", "label", "overline"];
const STEPPED: FontName[] = ["display", "title", "heading", "lead"];
const ALL: FontName[] = [...SIZES, "code"];
const SAMPLE: Record<TextSize, string> = {
  display: "Real-time perception",
  title: "Real-time perception",
  heading: "Real-time perception",
  lead: "Real-time perception with memory",
  body: "Real-time perception with memory",
  label: "Real-time perception with memory",
  overline: "Early access",
};
const track = (n: number) => (n === 0 ? "0" : `${n}em`);

export default function Page() {
  return (
    <Doc path="/paper/type/" name="Type" lead="Inter and Respan Mono. Seven sizes, two weights.">
      <Section name="Typefaces">
        <Typeface name="Inter" family="sans" download="https://rsms.me/inter/download/" />
        <Typeface name="Respan Mono" family="mono" download="/fonts/RespanMono.zip" note="Can be replaced by Roboto Mono" />
      </Section>
      <Section name="Together">
        <Pairing />
      </Section>
      <Section name="Sizes">
        <Table
          columns={[{ name: "Name", nowrap: true }, { name: "Sample" }, { name: "Size / line", align: "end" }]}
          rows={SIZES.map((s) => [
            <Code key="n" copy={`var(--paper-font-${s})`}>{s}</Code>,
            <Text key={s} as="span" size={s}>
              {SAMPLE[s]}
            </Text>,
            `${font[s].desktop[0]} / ${font[s].desktop[1]}`,
          ])}
        />
      </Section>
      <Section name="On a phone">
        <Table
          columns={[{ name: "Name" }, { name: "Desktop", align: "end" }, { name: "Phone", align: "end" }]}
          rows={STEPPED.map((s) => [<Code key="n" copy={`var(--paper-font-${s})`}>{s}</Code>, `${font[s].desktop[0]} / ${font[s].desktop[1]}`, `${font[s].phone[0]} / ${font[s].phone[1]}`])}
        />
      </Section>
      <Section name="Tokens">
        <Table
          columns={[{ name: "Name", nowrap: true }, { name: "For" }, { name: "Weight", align: "end" }, { name: "Spacing", align: "end" }]}
          rows={ALL.map((s) => [<Code key="n" copy={`var(--paper-font-${s})`}>{s}</Code>, font[s].use, String(font[s].weight), track(font[s].tracking)])}
        />
      </Section>
      <Source name="text" />
    </Doc>
  );
}
