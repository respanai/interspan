import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Tooltip" };

export default function Page() {
  return (
    <Doc path="/pages/tooltip/" name="Tooltip" lead="A few words beside a control, or a look at where a link goes. Both open under the pointer and on keyboard focus.">
      <Section name="Tooltip">
        <Example name="tooltip/basic" />
      </Section>
      <Section name="Hover card">
        <Example name="tooltip/hover-card" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>content</Code>, "Tooltip: a few words. HoverCard: any content.", "Required"],
            [<Code key="2" copy>open</Code>, "Tooltip only. Holds it open, as a copy button does to say Copied.", "Follows the pointer"],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Table
          columns={[{ name: "Do", nowrap: true }, { name: "Why" }]}
          rows={[
            ["Say what a click does", "Copy, Saves a draft. Not the control's own name again."],
            ["Keep it to a phrase", "Anything longer is a hover card, or text on the page."],
            ["Never hide what is needed", "A phone has no hover. The page must work without it."],
          ]}
        />
      </Section>
      <Source name="tooltip" />
    </Doc>
  );
}
