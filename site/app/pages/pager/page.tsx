import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "The page before and the page after, at the end of a page in a series.";

export const metadata = docMetadata("Pager", LEAD, "/pages/pager/");

export default function Page() {
  return (
    <Doc path="/pages/pager/" name="Pager" lead={LEAD}>
      <Section name="Pager">
        <Example name="pager/basic" />
      </Section>
      <Section name="Next only">
        <Example name="pager/next" />
      </Section>
      <Section name="Props">
        <Props
        of="Pager"
        rows={[
          ["previous", "href, title. One of the two is needed."],
          ["next", "href, title"],
        ]}
      />
      </Section>
      <Source name="pager" />
    </Doc>
  );
}
