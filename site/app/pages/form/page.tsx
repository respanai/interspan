import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Fields, the buttons for them and a line under, set out so no page picks a gap.";

export const metadata = docMetadata("Form", LEAD, "/pages/form/");

export default function Page() {
  return (
    <Doc path="/pages/form/" name="Form" lead={LEAD}>
      <Section name="One task alone">
        <Example name="form/sign-in" />
      </Section>
      <Section name="In a page">
        <Example name="form/settings" />
      </Section>
      <Section name="Inside a panel">
        <Example name="form/compact" />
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
                children
              </Code>,
              "Its fields, one under another 24 apart",
              "Required",
            ],
            [
              <Code key="b" copy>
                actions
              </Code>,
              "Its buttons, the submit first, in a row 40 under the last field",
              "Required",
            ],
            [
              <Code key="s" copy>
                size
              </Code>,
              "small, large. Every field and button in the form takes it, so a button is never smaller than the fields above it",
              "small in an app, else large",
            ],
            [
              <Code key="density" copy>density</Code>,
              "default, compact. Compact keeps fields and actions 16 apart, with an optional note 12 under the buttons. Labels and hints keep their usual gaps",
              "default",
            ],
            [
              <Code key="c" copy>
                note
              </Code>,
              "One line under the buttons in secondary text, such as a way to the other door. Its buttons keep their own size",
              "None",
            ],
            [
              <Code key="d" copy>
                action
              </Code>,
              "An address, or a server action that gets the form's data",
              "None",
            ],
            [
              <Code key="e" copy>
                onSubmit
              </Code>,
              "Runs on submit",
              "None",
            ],
            [
              <Code key="f" copy>
                Narrow
              </Code>,
              "One task alone in the middle of the page, a door: 416 wide at any window width, its parts 40 apart. Put a Heading and a Form in it, in a Page with layout \"door\"",
              "From layout",
            ],
          ]}
        />
      </Section>
      <Source name="form" />
    </Doc>
  );
}
