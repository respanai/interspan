import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Controls on the page’s four columns.";

export const metadata = docMetadata("Toolbar", LEAD, "/pages/toolbar/");

const prop = (name: string) => (
  <Code key={name} copy>
    {name}
  </Code>
);

export default function Page() {
  return (
    <Doc path="/pages/toolbar/" name="Toolbar" lead={LEAD}>
      <Section name="Over a table">
        <Example name="toolbar/basic" />
        <Text size="body">
          Every control takes one column, and a second row stands on the lines of the first. A button with words keeps its own width.
        </Text>
      </Section>
      <Section name="Beside a title">
        <Example name="toolbar/heading" />
        <Text size="body">
          A <Code>ControlColumn</Code> last in a Heading’s <Code>actions</Code> stands over the Toolbar’s <Code>end</Code>.
        </Text>
      </Section>
      <Section name="In an Inspector">
        <Example name="toolbar/inspector" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Component", nowrap: true }, { name: "Prop", nowrap: true }, { name: "Values", under: true }]}
          rows={[
            [prop("Toolbar"), "children", "A Field, Filters, Picker, Menu, Popover, Segmented"],
            [prop("Toolbar"), "end", "What acts on the whole: one wide control and an icon Button"],
            [prop("ControlColumn"), "children", "One control, alone or with an icon Button"],
          ]}
        />
      </Section>
      <Source name="toolbar" />
    </Doc>
  );
}
