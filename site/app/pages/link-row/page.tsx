import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "The categories of an index, the current one marked.";

export const metadata = docMetadata("LinkRow", LEAD, "/pages/link-row/");

export default function Page() {
  return (
    <Doc path="/pages/link-row/" name="LinkRow" lead={LEAD}>
      <Section name="LinkRow">
        <Example name="linkrow/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="LinkRow"
        rows={[
          ["label", "Names the row for a screen reader: Categories."],
          ["items", "name, href"],
          ["current", "The href of the page you are on."],
        ]}
      />
      </Section>
      <Source name="link-row" />
    </Doc>
  );
}
