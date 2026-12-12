import { Code, Field, Stack, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Field" };

export default function Page() {
  return (
    <Doc path="/paper/field/" name="Field" lead="A label, a line to write on and a place for one error. No box.">
      <Section name="Field">
        <Example
          stack
          code={`<Field label="Email" name="email" type="email" placeholder="you@company.com" />
<Field label="What are you building?" name="about" multiline />`}
        >
          <Stack gap={24}>
            <Field label="Email" name="email" type="email" placeholder="you@company.com" autoComplete="email" />
            <Field label="What are you building?" name="about" multiline />
          </Stack>
        </Example>
        <Text size="body">The line turns to ink while you write. The input is 44px high, and its text is 16px on a phone so the page does not zoom.</Text>
      </Section>
      <Section name="Error">
        <Example stack code={`<Field label="Email" name="email" type="email" defaultValue="andy@" error="Enter a full email address" />`}>
          <Field label="Email" name="email-error" type="email" defaultValue="andy@" error="Enter a full email address" />
        </Example>
        <Text size="body">Say what is wrong in a few words. The line and the words are red, and a screen reader hears them.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>label</Code>, "What to write. Always shown.", "Required"],
            [<Code key="2" copy>name</Code>, "The name the form sends.", "Required"],
            [<Code key="3" copy>type</Code>, "text, email, url, search", ""],
            [<Code key="4" copy>multiline</Code>, "Grows with what is written.", ""],
            [<Code key="5" copy>error</Code>, "What is wrong.", ""],
            [<Code key="6" copy>placeholder</Code>, "An example, never the label.", ""],
          ]}
        />
      </Section>
      <Source name="field" />
    </Doc>
  );
}
