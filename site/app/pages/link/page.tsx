import { Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A link in a sentence or on a line of its own.";

export const metadata = docMetadata("Link", LEAD, "/pages/link/");

export default function Page() {
  return (
    <Doc path="/pages/link/" name="Link" lead={LEAD}>
      <Section name="Variants">
        <Example name="link/variants" />
        <Table
          columns={[{ name: "Variant", nowrap: true }, { name: "Use" }, { name: "Under a pointer" }]}
          rows={[
            ["inline", "A link inside a sentence.", "Its underline takes the text color."],
            ["tag", "The name of one thing inside a sentence: a chat, a file, a person.", "Its fill gets stronger."],
            ["standalone", "The action of a section, on its own line.", "An underline appears."],
            ["subtle", "Navigation: bars, footers, lists.", "Secondary text turns to text."],
          ]}
        />
      </Section>
      <Section name="Tag">
        <Example name="link/tag" />
      </Section>
      <Section name="Mention">
        <Example name="link/mention" />
      </Section>
      <Section name="Data attributes">
        <Example name="link/data" />
      </Section>
      <Section name="Router">
        <Example name="link/provider" />
      </Section>
      <Section name="Props">
        <Props
        of="Link"
        rows={[
          ["href", "Where it goes."],
          ["variant", "inline, tag, standalone, subtle"],
          ["icon", "Before the name in a tag: a mark or a small Avatar. Not read out."],
          ["tone", "How what a tag names stands: neutral, success, warning, error. Left out, it is blue."],
          ["download", "Saves the file instead of opening it. A string names the file. Always a plain a."],
          ["newTab", "true opens a page of this site in a new tab. false opens a link off the site in place, such as a switch to another app of yours.", "Off the site: new tab"],
          ["prefetch", "Passed to the LinkProvider component, for one Next.js Link’s prefetch.", "The component’s own"],
          ["data-*", "Passed on as given, for analytics."],
          ["aria-*", "label, describedby, controls, expanded, haspopup, current."],
        ]}
      />
        <Props
        of="Mention"
        rows={[
          ["you", "It names the reader, alone or in a group: filled."],
        ]}
      />
        <Props
        of="LinkProvider"
        rows={[
          ["component", "The link every component renders for a page of this site: Next.js Link, for one. Links that leave the site stay a plain a.", "a"],
        ]}
      />
      </Section>
      <Source name="link" />
    </Doc>
  );
}
