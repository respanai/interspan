import { Table, Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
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
        <Props
          of="Tooltip"
          rows={[
            ["content", "A few words"],
            ["children", "What it is over"],
            ["keys", "The keys that do the same, by name"],
            ["detail", "A second line, for what the words leave open"],
            ["whenCut", "Only where an ellipsis ends the words under it, to say them whole"],
            ["open", "Holds it open", "Follows the pointer"],
          ]}
        />
        <Part name="HoverCard">
          <Props
            of="HoverCard"
            rows={[
              ["title, description", "A title over its line", "Required"],
              ["preview", "In place of a title: a specimen, a picture or a Summary"],
              ["onArrive", "The pointer or the focus arrived: start loading what the card shows"],
              ["children", "What it is over"],
            ]}
          />
        </Part>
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
