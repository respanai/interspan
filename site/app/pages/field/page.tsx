import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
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
        <Props
        of="Field"
        rows={[
          ["size", "small, large: the heights and text of Button", "small in an app, else large"],
          ["label", "Always shown."],
          ["name", "The name the form sends."],
          ["type", "text, email, password, search, url, number, time, date. date opens a month to pick from and sends yyyy-mm-dd", "\"text\""],
          ["multiline", "Grows with what is written."],
          ["error", "What is wrong."],
          ["placeholder", "An example, never the label."],
          ["hint", "One line under the field; an error takes its place"],
          ["disabled", "A value that cannot change here"],
          ["mono", "Set in mono, for a URL or data"],
          ["fill", "Fills what holds it, past four columns: a search over a list, a framed panel"],
          ["hideLabel", "Read out but not shown, where a heading or column already names it"],
          ["unit", "text, side: before or after the value, inside the box"],
          ["icon", "A mark before the words, as a search’s magnifier, at the size of a button’s mark. Not with a unit before or with multiline"],
          ["role, aria-*, enterKeyHint, data-*", "Passed on to the input, for a search that suggests: role combobox, aria-expanded, aria-controls, aria-activedescendant, aria-autocomplete. Not on a date"],
          ["value, onChange", "What is written, owned by the page"],
          ["defaultValue", "What is written at first, kept by the field"],
          ["required", "The form does not send without it"],
          ["autoComplete, inputMode, maxLength, autoFocus", "As on an input"],
          ["min, max, step", "The lowest, the highest and how far apart, for a number. min and max for a date"],
          ["onBlur", "Runs when it is left, to check it then"],
          ["ref", "The input, or the textarea with multiline"],
        ]}
      />
      </Section>
      <Source name="field" />
    </Doc>
  );
}
