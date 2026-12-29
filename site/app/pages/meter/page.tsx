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
      <Section name="Part of a whole">
        <Example name="meter/share" />
      </Section>
      <Section name="Against a goal">
        <Example name="meter/goal" />
      </Section>
      <Section name="Against the usual">
        <Example name="meter/against" />
      </Section>
      <Section name="Props">
        <Part name="Meter">
          <Props
            of="Meter"
            rows={[
              ["label", "What is measured"],
              ["value", "How much is used"],
              ["max", "The limit"],
              ["format", 'count, money, percent, duration, or a currency: { money: "EUR" }', "count"],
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
        <Part name="Against">
          <Props of="Against" rows={[["items", "One to four measures. Each a name, its value, the usual value, and a label that says the usual with its unit"]]} />
        </Part>
      </Section>
      <Source name="meter" />
    </Doc>
  );
}
