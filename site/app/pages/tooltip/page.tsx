import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A few words on hover or focus. A hover card previews a link.";

export const metadata = docMetadata("Tooltip", LEAD, "/pages/tooltip/");

export default function Page() {
  return (
    <Doc path="/pages/tooltip/" name="Tooltip" lead={LEAD}>
      <Section name="Example">
        <Example name="tooltip/basic" />
      </Section>
      <Section name="Keys and detail">
        <Example name="tooltip/keys" />
      </Section>
      <Section name="Hover card">
        <Example name="tooltip/hover-card" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="1" copy>content</Code>, "Tooltip: a few words.", "Required"],
            [<Code key="keys" copy>keys</Code>, "Tooltip: the keys that do the same, by name.", "None"],
            [<Code key="detail" copy>detail</Code>, "Tooltip: a second line, for what the words leave open.", "None"],
            [<Code key="3" copy>title, description</Code>, "HoverCard: a title over its line, set by the card.", "Required"],
            [<Code key="4" copy>preview</Code>, "HoverCard, in place of a title: the thing itself, a specimen or a picture.", "None"],
            [<Code key="2" copy>open</Code>, "Tooltip only. Holds it open.", "Follows the pointer"],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Table
          columns={[{ name: "Do", nowrap: true }, { name: "Why" }]}
          rows={[
            ["Say what a click does", "“Saves a draft”, not the control’s name."],
            ["Keep it to a phrase", "Anything longer is a hover card, or text on the page."],
            ["Never hide what is needed", "A phone has no hover. The page must work without it."],
          ]}
        />
      </Section>
      <Source name="tooltip" />
    </Doc>
  );
}
