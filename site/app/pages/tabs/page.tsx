import { Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Views of one thing, one open at a time.";

export const metadata = docMetadata("Tabs", LEAD, "/pages/tabs/");

export default function Page() {
  return (
    <Doc path="/pages/tabs/" name="Tabs" lead={LEAD}>
      <Section name="Line">
        <Example name="tabs/basic" />
      </Section>
      <Section name="Switch">
        <Example name="tabs/switch" />
      </Section>
      <Section name="Links">
        <Example name="tabs/links" />
      </Section>
      <Section name="Props">
        <Props
        of="Tabs"
        rows={[
          ["label", "What the tabs are views of, for a screen reader."],
          ["variant", "line for parts of a page, switch for views of one thing."],
          ["tabs", "A name and its content for each. Names must differ."],
          ["defaultValue", "The name of the tab open at first.", "The first"],
          ["value", "The open tab’s name, when the page holds it. Give onChange with it."],
          ["onChange", "Runs with the name of the tab chosen."],
          ["tabs[].icon", "Stands in place of the name, which is then read out: an emoji, a logo"],
          ["tabs[].count", "How many things the tab holds, muted after its name"],
          ["onValueChange", "The older name of onChange"],
        ]}
      />
      </Section>
      <Section name="TabLinks">
        <Text size="body">
          Views that are pages of their own, such as the parts of Settings.
        </Text>
        <Props
          of="TabLinks"
          rows={[
            ["label", "What the tabs are views of, for a screen reader"],
            ["variant", "line, or switch for names alone in an app’s bar", "line"],
            ["tabs", "name, href and count for each"],
            ["current", "The open one’s name"],
          ]}
        />
      </Section>
      <Source name="tabs" />
    </Doc>
  );
}
