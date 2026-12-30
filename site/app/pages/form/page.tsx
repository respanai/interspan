import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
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
        <Props
        of="Form"
        rows={[
          ["children", "Its fields, one under another, 24 px apart"],
          ["actions", "Its buttons, the submit first, in a row 40 px under the last field"],
          ["size", "small, large. Every field and button in the form takes it, so a button is never smaller than the fields above it", "small in an app, else large"],
          ["density", "default, compact. compact sets fields and buttons 16 px apart, for a short form such as sign in", "default"],
          ["note", "One line under the buttons in secondary text, such as a link to sign up on a sign in form"],
          ["action", "An address, or a server action that gets the form’s data"],
          ["onSubmit", "Runs on submit"],
          ["id", "For a button outside the form to submit it"],
        ]}
      />
      </Section>
      <Source name="form" />
    </Doc>
  );
}
