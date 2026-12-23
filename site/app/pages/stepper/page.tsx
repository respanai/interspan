import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
        <Table
          columns={[
            { name: "Prop", nowrap: true },
            { name: "Values", under: true },
            { name: "Default", tone: "secondary", narrow: true },
          ]}
          rows={[
            [
              <Code key="a" copy>
                label
              </Code>,
              "What the number counts, over the control",
              "Required",
            ],
            [
              <Code key="b" copy>
                value
              </Code>,
              "The number",
              "Required",
            ],
            [
              <Code key="c" copy>
                onChange
              </Code>,
              "Runs with the new number, kept within min and max",
              "Required",
            ],
            [
              <Code key="d" copy>
                min, max
              </Code>,
              "The ends. A button is off at its end",
              "None",
            ],
            [
              <Code key="e" copy>
                step
              </Code>,
              "How far one press goes. Arrow keys step too",
              "1",
            ],
            [
              <Code key="f" copy>
                unit
              </Code>,
              "Words after the number, read with it",
              "None",
            ],
            [
              <Code key="g" copy>
                hideLabel
              </Code>,
              "Keeps the label for screen readers only",
              "false",
            ],
            [
              <Code key="off" copy>
                disabled
              </Code>,
              "A value that cannot change here",
              "false",
            ],
          ]}
        />
      </Section>
      <Source name="stepper" />
    </Doc>
  );
}
