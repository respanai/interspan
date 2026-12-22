import { Code, Link, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
            ["standalone", "The action of a section, on its own line.", "An underline appears."],
            ["subtle", "Navigation: bars, footers, lists.", "Secondary text turns to text."],
          ]}
        />
      </Section>
      <Section name="Data attributes">
        <Example name="link/data" />
      </Section>
      <Section name="Router">
        <Example name="link/provider" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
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
            [
              <Code key="dl" copy>
                download
              </Code>,
              "Saves the file instead of opening it. A string names the file. Always a plain a.",
              "None",
            ],
            [
              <Code key="nt" copy>
                newTab
              </Code>,
              "true opens a page of this site in a new tab. false opens a link off the site in place, such as a switch to another app of yours.",
              "Off the site: new tab",
            ],
            [
              <Code key="pf" copy>
                prefetch
              </Code>,
              "Passed to the LinkProvider component, for one Next.js Link's prefetch.",
              "The component's own",
            ],
            [
              <Code key="3" copy>
                data-*
              </Code>,
              "Passed on as given, for analytics.",
              "None",
            ],
            [
              <Code key="4" copy>
                aria-*
              </Code>,
              "label, describedby, controls, expanded, haspopup, current.",
              "None",
            ],
          ]}
        />
        <Table
          columns={[{ name: "LinkProvider", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                component
              </Code>,
              "The link every component renders for a page of this site: Next.js Link, for one. Links that leave the site stay a plain a.",
              "a",
            ],
          ]}
        />
      </Section>
      <Source name="link" />
    </Doc>
  );
}
