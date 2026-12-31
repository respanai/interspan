import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "How much of a limit is used.";

export const metadata = docMetadata("Meter", LEAD, "/pages/meter/");

export default function Page() {
  return (
    <Doc path="/pages/meter/" name="Meter" lead={LEAD}>
      <Section name="Three levels">
        <Example name="meter/basic" />
      </Section>
      <Section name="A limit that starts over">
        <Example name="meter/pace" />
      </Section>
      <Section name="Part of a whole">
        <Example name="meter/share" />
      </Section>
      <Section name="Against a goal">
        <Example name="meter/goal" />
      </Section>
      <Section name="Props">
        <Part name="Meter">
          <Props
            of="Meter"
            rows={[
              ["label", "What is measured"],
              ["value", "How much is used"],
              ["max", "The limit"],
              ["format", 'count, money, percent, duration, or a currency: { money: "EUR" }. A percent of 1 reads “42% used”', "count"],
              ["note", "The line under the bar: when the limit starts over"],
              ["pace", "For a limit that starts over: at, where an even use would stand by now, a mark on the bar; says, what follows; isOver, used up too early, in orange"],
            ]}
          />
        </Part>
        <Part name="Share">
          <Props
            of="Share"
            rows={[
              ["value", "The row’s part"],
              ["of", "The whole"],
              ["goal", "The whole is a goal: the percent goes past 100, green once reached and orange before"],
            ]}
          />
        </Part>
      </Section>
      <Source name="meter" />
    </Doc>
  );
}
