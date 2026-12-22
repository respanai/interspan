import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
          The fields go in the body; Submit and Cancel are drawn for you. <Code>onSubmit</Code> gets the form&apos;s data. Submit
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
          A card the page holds open until something changes, such as an account without access over the app it can't use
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Kind", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [prop("open"), "All", "Whether it is open.", "Required"],
            [prop("onClose"), "All but held", "Runs once it has closed, however it closed.", "Required"],
            [prop("title"), "All", "What the task is. For a confirm, the question.", "Required"],
            [prop("kind"), "All", "task, form, confirm, secret or held.", "task"],
            [prop("children"), "task, form, held", "The body. For a form, its fields.", "Required"],
            [prop("actions"), "task, held", "Its buttons, the main one first, in a row 40 under the body. Required on held: the only way on.", "None"],
            [prop("width"), "task, form, held", "measure, wide or page.", "measure"],
            [prop("description"), "All but secret", "One line under the title.", "None"],
            [prop("views"), "task", "Tabs held in the head: label, tabs, and value with onChange to hold the open one. In place of children.", "None"],
            [prop("submitLabel"), "form", "What Submit says.", "Required"],
            [prop("onSubmit"), "form", "Gets the form's data. Throw to show what went wrong; throw a FieldError to show it under a field.", "Required"],
            [prop("consequence"), "confirm", "What happens if they go ahead, in one line.", "Required"],
            [prop("confirmLabel"), "confirm", "What the step is called.", "Required"],
            [prop("tone"), "confirm", "danger for a step that deletes or cannot be undone, primary for one that can.", "Required"],
            [prop("onConfirm"), "confirm", "Takes the step, with the fields' data. Throw to show what went wrong.", "Required"],
            [prop("secret"), "secret", "The value, with Copy.", "Required"],
            [prop("label"), "secret", "Its own name, over the value.", "Required"],
            [prop("note"), "secret", "Why to copy it now, in one line under the title.", "Required"],
          ]}
        />
      </Section>
      <Source name="dialog" />
    </Doc>
  );
}
