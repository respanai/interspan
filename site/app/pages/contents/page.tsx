import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Links to the parts of this page.";

export const metadata = docMetadata("Contents", LEAD, "/pages/contents/");

export default function Page() {
  return (
    <Doc path="/pages/contents/" name="Contents" lead={LEAD}>
      <Section name="Example">
        <Example name="contents/basic" />
      </Section>
      <Section name="Two columns">
        <Example name="contents/columns" />
      </Section>
      <Section name="Rail">
        <Example name="contents/rail" />
      </Section>
      <Section name="Props">
        <Props
        of="Contents"
        rows={[
          ["items", "A name and an anchor for each part."],
          ["columns", "1, 2", "1"],
          ["rail", "Beside the text, in view while it scrolls. Not with columns."],
        ]}
      />
      </Section>
      <Source name="contents" />
    </Doc>
  );
}
