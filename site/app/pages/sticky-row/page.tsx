import { Code, List, Link, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Tabs and filters that stay in view.";

export const metadata = docMetadata("StickyRow", LEAD, "/pages/sticky-row/");

export default function Page() {
  return (
    <Doc path="/pages/sticky-row/" name="StickyRow" lead={LEAD}>
      <Section name="Tabs and a Toolbar">
        <Example name="stickyrow/basic" />
        <Text size="body">
          Scroll the <Link variant="inline" href="/blocks/project/view/">project page</Link> to see both rows hold.
        </Text>
      </Section>
      <Section name="Rules">
        <List
          variant="bullet"
          items={[
            <>It holds in a Page with <Code>layout=&quot;app&quot;</Code>. Elsewhere, and in a dialog or a scroller, it is a plain row.</>,
            "Rows stack in page order, and the lowest ends in one line.",
            "A row holds as long as its parent is in view, so put it beside what it shapes, not in a box of its own.",
            "Rows that would take over a third of the window scroll with the page.",
            "On a phone, only the first row holds, and only when it is one line.",
            <>An app’s own top bar counts as the header when it is a sticky <Code>&lt;header&gt;</Code> before the row.</>,
          ]}
        />
      </Section>
      <Section name="Props">
        <Props of="StickyRow" rows={[["children", "TabLinks, a Toolbar, or tabs with actions beside them"]]} />
      </Section>
      <Source name="sticky-row" />
    </Doc>
  );
}
