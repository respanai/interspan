import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Says how something you started turned out.";

export const metadata = docMetadata("Toast", LEAD, "/pages/toast/");

const prop = (name: string) => (
  <Code key={name} copy>
    {name}
  </Code>
);
const PROPS = [{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "secondary" as const, narrow: true }];

export default function Page() {
  return (
    <Doc path="/pages/toast/" name="Toast" lead={LEAD}>
      <Section name="Tones">
        <Example name="toast/basic" />
      </Section>
      <Section name="In place">
        <Example name="toast/progress" />
        <Text size="body">
          <Code>toast</Code> returns an id. Give it back and the same toast changes.
        </Text>
      </Section>
      <Section name="Over a dialog">
        <Example name="toast/dialog" />
      </Section>
      <Section name="Set up">
        <Text size="body">
          Put one <Code>{"<Toaster />"}</Code> at the root of the app. Then call <Code>toast</Code> from anywhere in the browser, in or
          out of a component.
        </Text>
      </Section>
      <Section name="Which one">
        <Table
          columns={[{ name: "For", nowrap: true }, { name: "Use" }]}
          rows={[
            ["An export, a row’s action, a save from a menu", "toast"],
            ["An error in a form or dialog", "The field’s error, or throw in onSubmit"],
            ["A copy", "The button’s own Copied"],
            ["Something that stays true", "Callout"],
          ]}
        />
      </Section>
      <Section name="Options">
        <Table
          columns={PROPS}
          rows={[
            [prop("title"), "What happened, in a few words.", "Required"],
            [prop("tone"), "note, success, warning, error, loading", "note"],
            [prop("description"), "One line under it.", "None"],
            [prop("action"), "name and onSelect. Pressing it closes the toast, unless it is loading.", "None"],
            [prop("id"), "Change the toast with this id.", "A new toast"],
            [prop("closeAfter"), "Milliseconds, or false to stay.", "5000, or 10000 with an action. error and loading stay."],
            [prop("toast.close(id)"), "Close it.", "None"],
          ]}
        />
      </Section>
      <Section name="Behavior">
        <Table
          columns={[{ name: "When", nowrap: true }, { name: "Then" }]}
          rows={[
            ["More than three", "The newest three show. Older ones wait."],
            ["Pointed at, focused, or tab hidden", "The clock stops."],
            ["F6", "Focus moves to the toasts, and back."],
            ["Error", "Read out at once. Others wait their turn."],
          ]}
        />
      </Section>
      <Source name="toast" />
    </Doc>
  );
}
