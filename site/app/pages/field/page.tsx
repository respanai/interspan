import { Code, Field, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A label, a box to write in and one error.";

export const metadata = docMetadata("Field", LEAD, "/pages/field/");

export default function Page() {
  return (
    <Doc path="/pages/field/" name="Field" lead={LEAD}>
      <Section name="Example">
        <Example name="field/basic" />
      </Section>
      <Section name="Error">
        <Example name="field/error" />
      </Section>
      <Section name="Form">
        <Example name="field/form" />
      </Section>
      <Section name="Hint, mono and fixed">
        <Example name="field/hint" />
      </Section>
      <Section name="Search with a mark">
        <Example name="field/icon" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="0" copy>
                size
              </Code>,
              "small, large: the heights and text of Button",
              "small in an app, else large",
            ],
            [
              <Code key="1" copy>
                label
              </Code>,
              "Always shown.",
              "Required",
            ],
            [
              <Code key="2" copy>
                name
              </Code>,
              "The name the form sends.",
              "Required",
            ],
            [
              <Code key="3" copy>
                type
              </Code>,
              "text, email, url, search, password, date. date opens a month to pick from and sends yyyy-mm-dd",
              '"text"',
            ],
            [
              <Code key="4" copy>
                multiline
              </Code>,
              "Grows with what is written.",
              "false",
            ],
            [
              <Code key="5" copy>
                error
              </Code>,
              "What is wrong.",
              "None",
            ],
            [
              <Code key="6" copy>
                placeholder
              </Code>,
              "An example, never the label.",
              "None",
            ],
            [
              <Code key="n0" copy>
                hint
              </Code>,
              "One line under the field; an error takes its place",
              "None",
            ],
            [
              <Code key="n1" copy>
                disabled
              </Code>,
              "A value that cannot change here",
              "false",
            ],
            [
              <Code key="n2" copy>
                mono
              </Code>,
              "Set in mono, for a URL or data",
              "false",
            ],
            [
              <Code key="fill" copy>
                fill
              </Code>,
              "Fills what holds it, past four columns: a search over a list, a framed panel",
              "false",
            ],
            [
              <Code key="n3" copy>
                hideLabel
              </Code>,
              "Read out but not shown, where a heading or column already names it",
              "false",
            ],
            [
              <Code key="unit" copy>
                unit
              </Code>,
              "text, side: before or after the value, inside the box",
              "None",
            ],
            [
              <Code key="icon" copy>
                icon
              </Code>,
              "A mark before the words, as a search's magnifier, at the size of a button's mark. Not with a unit before or with multiline",
              "None",
            ],
            [
              <Code key="pass" copy>
                role, aria-*, enterKeyHint, data-*
              </Code>,
              "Passed on to the input, for a search that suggests: role combobox, aria-expanded, aria-controls, aria-activedescendant, aria-autocomplete. Not on a date",
              "None",
            ],
            [
              <Code key="n3" copy>
                type
              </Code>,
              "text, email, password, search, url, number, time, date",
              "text",
            ],
            [
              <Code key="ends" copy>
                min, max, step
              </Code>,
              "The lowest, the highest and how far apart, for type number. min and max for a date",
              "None",
            ],
            [
              <Code key="left" copy>
                onBlur
              </Code>,
              "Runs when it is left, to check it then",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="field" />
    </Doc>
  );
}
