import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "Where a page sits, from the top down to it.";

export const metadata = docMetadata("Breadcrumb", LEAD, "/pages/breadcrumb/");

export default function Page() {
  return (
    <Doc path="/pages/breadcrumb/" name="Breadcrumb" lead={LEAD}>
      <Section name="Breadcrumb">
        <Example name="breadcrumb/basic" />
      </Section>
      <Section name="Props">
        <Props
        of="Breadcrumb"
        rows={[
          ["items", "name, href"],
          ["items[].onSelect", "Instead of href: a place inside this page, such as a folder"],
        ]}
      />
      </Section>
      <Source name="breadcrumb" />
    </Doc>
  );
}
