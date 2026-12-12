import { Code, Link, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Link" };

export default function Page() {
  return (
    <Doc
      path="/pages/link/"
      name="Link"
      lead="Three variants: inline in a sentence, standalone as an action, subtle for getting around."
    >
      <Section name="Variants">
        <Example name="link/variants" />
        <Table
          columns={[{ name: "Variant", nowrap: true }, { name: "For" }, { name: "Under a pointer" }]}
          rows={[
            ["inline", "A link inside a sentence.", "Its underline turns to ink."],
            ["standalone", "The action of a section, on its own line.", "An underline appears."],
            ["subtle", "Navigation: bars, footers, lists.", "Soft ink turns to ink."],
          ]}
        />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                href
              </Code>,
              "Where it goes.",
              "Required",
            ],
            [
              <Code key="2" copy>
                variant
              </Code>,
              "inline, standalone, subtle",
              "Required",
            ],
          ]}
        />
      </Section>
      <Source name="link" />
    </Doc>
  );
}
