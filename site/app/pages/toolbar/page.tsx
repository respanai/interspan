import { Code, Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Controls on the page’s four columns.";

export const metadata = docMetadata("Toolbar", LEAD, "/pages/toolbar/");

export default function Page() {
  return (
    <Doc path="/pages/toolbar/" name="Toolbar" lead={LEAD} wide>
      <Section name="Over a table">
        <Example name="toolbar/basic" />
        <Text size="body">
          Every control takes one column, and a second row stands on the lines of the first. A button with words, and a Segmented, keep their own width. On a phone a Segmented fills its line.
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
        <Props
          of="Toolbar"
          rows={[
            ["children", "A Field, Filters, Picker, Menu, Popover, Segmented"],
            ["end", "What acts on the whole: one wide control and an icon Button"],
          ]}
        />
        <Part name="ControlColumn">
          <Props
            of="ControlColumn"
            rows={[
              ["children", "One control, alone or with an icon Button"],
            ]}
          />
        </Part>
      </Section>
      <Source name="toolbar" />
    </Doc>
  );
}
