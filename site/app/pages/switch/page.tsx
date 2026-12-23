import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A setting that is on or off, and applies as it changes.";

export const metadata = docMetadata("Switch", LEAD, "/pages/switch/");

export default function Page() {
  return (
    <Doc path="/pages/switch/" name="Switch" lead={LEAD}>
      <Section name="Switch">
        <Example name="switch/basic" />
      </Section>
      <Section name="Settings">
        <Example name="switch/settings" />
      </Section>
      <Section name="Switch or checkbox">
        <Table
          columns={[{ name: "Use", nowrap: true }, { name: "When" }]}
          rows={[
            ["Switch", "The change applies at once: billing period, a kind of cookie, a setting saved as it changes."],
            ["Checkbox", "The choice is sent later with a form: agreeing to terms, what to include in an export."],
          ]}
        />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>label</Code>, "What turning it on means.", "Required"],
            [<Code key="1" copy>checked, onChange</Code>, "On or off, owned by the page.", "Required"],
            [<Code key="def" copy>defaultChecked</Code>, "The first state, kept by the switch", "false"],
            [<Code key="s" copy>size</Code>, "small, large", "small in an app, else large"],
            [<Code key="d" copy>disabled</Code>, "true, false", "false"],
            [<Code key="h" copy>hideLabel</Code>, "true, false", "false"],
          ]}
        />
      </Section>
      <Section name="Keyboard">
        <Table
          columns={[{ name: "Key", nowrap: true }, { name: "Does" }]}
          rows={[["Space", "Turns it on or off."]]}
        />
      </Section>
      <Source name="switch" />
    </Doc>
  );
}
