import { Code, Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A card over the page for one short task.";

export const metadata = docMetadata("Dialog", LEAD, "/pages/dialog/");

const prop = (name: string) => (
  <Code key={name} copy>
    {name}
  </Code>
);

export default function Page() {
  return (
    <Doc path="/pages/dialog/" name="Dialog" lead={LEAD}>
      <Section name="Confirm">
        <Example name="dialog/basic" />
        <Text size="body">
          A question before a step that is hard to take back. Focus starts on Cancel, so Enter never takes the step. While{" "}
          <Code>onConfirm</Code> runs the card holds and cannot be closed. It closes when the step resolves, and shows the
          error in place when it throws.
        </Text>
      </Section>
      <Section name="What changes">
        <Example name="dialog/changes" />
        <Text size="body">
          Under the consequence, <Code>Properties</Code> with a <Code>before</Code> shows what changes, and a field takes what the step
          needs. <Code>onConfirm</Code> gets what the fields hold. Enter never takes the step.
        </Text>
      </Section>
      <Section name="Form">
        <Example name="dialog/form" />
        <Text size="body">
          The fields go in the body; Submit and Cancel are drawn for you. <Code>onSubmit</Code> gets the form’s data. Submit
          with the name empty to see the error.
        </Text>
        <Text size="body">
          A refusal about one field, such as an email that is already a member, is thrown as{" "}
          <Code>{"new FieldError({ email: \"Already a member\" })"}</Code>: it shows under that field and focus goes there. Any other
          error shows over the buttons.
        </Text>
        <Text size="body">
          In Next, a server action that calls <Code>redirect()</Code> rejects with a redirect while the page is already leaving. Pass
          it on with <Code>unstable_rethrow</Code> before you throw anything of your own, so the dialog stays held until the page goes.
        </Text>
      </Section>
      <Section name="Secret">
        <Example name="dialog/secret" />
        <Text size="body">
          A value shown once, such as a new key. Nothing closes it until the value is copied: there is no cross, Done waits,
          and Escape and the veil do nothing. Once copied it closes like any other.
        </Text>
      </Section>
      <Section name="Held">
        <Example name="dialog/held" />
        <Text size="body">
          A card the page holds open until something changes, such as an account without access over the app it can’t use
          yet. It has no cross, and Escape and the veil do nothing: its own buttons are the only way on. The page closes it
          by setting <Code>open</Code> to false, so it takes no <Code>onClose</Code>.
        </Text>
      </Section>
      <Section name="Wide">
        <Example name="dialog/wide" />
        <Text size="body">
          Every dialog keeps its head and buttons still while a long body scrolls. Wide is four modules of the grid, for a
          task that holds more.
        </Text>
      </Section>
      <Section name="Brief">
        <Example name="dialog/brief" />
        <Text size="body">
          Page is six modules, for a brief of its own. <Code>description</Code> sets one line under the title, and{" "}
          <Code>views</Code> holds tab names in the head while the open view scrolls under them.
        </Text>
      </Section>
      <Section name="Outside a Page">
        <Text size="body">
          A Dialog takes its type, focus ring and colors from the Interspan element around it. Inside a Page that is the page.
          On a page that is not one, such as a sign in opened over another site, hold it in <Code>Mode</Code>, which adds
          nothing else.
        </Text>
      </Section>
      <Section name="Props">
        <Text size="body">
          A prop named for one kind is taken by that kind only.
        </Text>
        <Props
          of="Dialog"
          rows={[
            ["kind", "task, form, confirm, secret, held", "task"],
            ["open", "Whether it is open"],
            ["onClose", "Runs once it has closed, however it closed. Not on held.", "Required"],
            ["title", "What the task is. For a confirm, the question."],
            ["description", "One line under the title. Not on secret."],
            ["children", "task, form, held: the body. For a form, its fields. For a confirm, what changes.", "Required"],
            ["actions", "task, held: its buttons, the main one first. held needs them."],
            ["width", "task, form, held: measure, wide, page", "measure"],
            ["views", "task: tabs held in the head, in place of children"],
            ["submitLabel", "form: what the submit button says", "Required"],
            ["onSubmit", "form: gets the form’s data. Throw to show what went wrong; throw a FieldError to show it under a field.", "Required"],
            ["consequence", "confirm: what happens if they go ahead, in one line", "Required"],
            ["confirmLabel", "confirm: what the step is called", "Required"],
            ["tone", "confirm: danger for a step that deletes or cannot be undone, primary for one that can", "Required"],
            ["onConfirm", "confirm: takes the step, with the fields’ data. Throw to show what went wrong.", "Required"],
            ["secret", "secret: the value, with Copy", "Required"],
            ["label", "secret: its own name, over the value", "Required"],
            ["note", "secret: why to copy it now, in one line under the title", "Required"],
            ["closeLabel", "Read out for the cross", "Close"],
          ]}
        />
        <Part name="FieldError">
          <Text size="body">
            Thrown in <Code>onSubmit</Code> or <Code>onConfirm</Code> when one field is refused: <Code copy>{'throw new FieldError({ email: "Enter an email address" })'}</Code>. Each key is a field’s name. Its words show under that field, and focus goes there.
          </Text>
        </Part>
      </Section>
      <Source name="dialog" />
    </Doc>
  );
}
