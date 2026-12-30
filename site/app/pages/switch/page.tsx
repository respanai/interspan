import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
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
        <Props
        of="Switch"
        rows={[
          ["label", "What turning it on means."],
          ["checked, onChange", "On or off, owned by the page."],
          ["defaultChecked", "The first state, kept by the switch"],
          ["size", "small, large", "small in an app, else large"],
          ["disabled", "true, false"],
          ["hideLabel", "true, false"],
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
