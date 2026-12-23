import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A trend in the space of a word.";

export const metadata = docMetadata("Sparkline", LEAD, "/pages/sparkline/");

export default function Page() {
  return (
    <Doc path="/pages/sparkline/" name="Sparkline" lead={LEAD}>
      <Section name="In a table">
        <Example name="sparkline/table" />
      </Section>
      <Section name="Props">
        <Props
        of="Sparkline"
        rows={[
          ["values", "Numbers, null for a gap"],
          ["tone", "neutral, success, warning, error", "neutral"],
          ["label", "Names the trend; without it the line is decoration"],
          ["points", "What each value is (a day, an hour), shown in the tip"],
          ["format", "count, money, percent, duration, or a currency: { money: \"EUR\" }", "count"],
          ["brand", "A provider’s name: the line takes its color"],
        ]}
      />
      </Section>
      <Source name="sparkline" />
    </Doc>
  );
}
