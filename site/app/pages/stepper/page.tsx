import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A whole number set by steps, or typed.";

export const metadata = docMetadata("Stepper", LEAD, "/pages/stepper/");

export default function Page() {
  return (
    <Doc path="/pages/stepper/" name="Stepper" lead={LEAD}>
      <Section name="In a row of controls">
        <Example name="stepper/calculator" />
      </Section>
      <Section name="Props">
        <Props
        of="Stepper"
        rows={[
          ["label", "What the number counts, over the control"],
          ["value", "The number"],
          ["onChange", "Runs with the new number, kept within min and max"],
          ["min, max", "The ends. A button is off at its end"],
          ["step", "How far one press goes. Arrow keys step too", "1"],
          ["unit", "Words after the number, read with it"],
          ["hideLabel", "Keeps the label for screen readers only"],
          ["disabled", "A value that cannot change here"],
        ]}
      />
      </Section>
      <Source name="stepper" />
    </Doc>
  );
}
