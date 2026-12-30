import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "A label, one choice from a list and a place for one error, in a form. A toolbar uses Picker.";

export const metadata = docMetadata("Select", LEAD, "/pages/select/");

export default function Page() {
  return (
    <Doc path="/pages/select/" name="Select" lead={LEAD}>
      <Section name="Select">
        <Example name="select/basic" />
      </Section>
      <Section name="Error">
        <Example name="select/error" />
      </Section>
      <Section name="Sizes">
        <Example name="select/sizes" />
      </Section>
      <Section name="Props">
        <Props
        of="Select"
        rows={[
          ["size", "small in a dense form row, large in a form: the heights and text of Button", "small in an app, else large"],
          ["label", "What the choice is."],
          ["name", "The form field’s name."],
          ["options", "value, label"],
          ["value, onChange", "The choice, owned by the page."],
          ["valueIcon", "Show a mark for the current value. A filled select keeps the label beside it. Native options keep their names."],
          ["defaultValue", "The first choice, kept by the select."],
          ["placeholder", "Shown faint until something is chosen."],
          ["required", "true, false"],
          ["error", "What is wrong."],
          ["disabled", "A choice this person may not change"],
          ["hideLabel", "Read out but not shown, where a heading or column already names it"],
          ["hint", "One line under it that says what to know before choosing"],
          ["ref", "The select itself, to focus it"],
          ["onBlur", "Runs when it is left, to check it then"],
          ["fill", "Fills what holds it, past four columns, beside Fields with fill"],
        ]}
      />
      </Section>
      <Source name="select" />
    </Doc>
  );
}
