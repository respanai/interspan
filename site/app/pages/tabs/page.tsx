import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Views of one thing, one open at a time.";

export const metadata = docMetadata("Tabs", LEAD, "/pages/tabs/");

export default function Page() {
  return (
    <Doc path="/pages/tabs/" name="Tabs" lead={LEAD}>
      <Section name="Line">
        <Example name="tabs/basic" />
      </Section>
      <Section name="Switch">
        <Example name="tabs/switch" />
      </Section>
      <Section name="Links">
        <Example name="tabs/links" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                label
              </Code>,
              "What the tabs are views of, for a screen reader.",
              "Required",
            ],
            [
              <Code key="3" copy>
                variant
              </Code>,
              "line for parts of a page, switch for views of one thing.",
              "Required",
            ],
            [
              <Code key="2" copy>
                tabs
              </Code>,
              "A name and its content for each. Names must differ.",
              "Required",
            ],
            [
              <Code key="4" copy>
                defaultValue
              </Code>,
              "The name of the tab open at first.",
              "The first",
            ],
            [
              <Code key="5" copy>
                value
              </Code>,
              "The open tab's name, when the page holds it. Give onChange with it.",
              "None",
            ],
            [
              <Code key="6" copy>
                onChange
              </Code>,
              "Runs with the name of the tab chosen.",
              "None",
            ],
            [
              <Code key="links" copy>
                TabLinks
              </Code>,
              "Views that are pages. label, tabs with name, href and count, and current, the open one's name. variant is line, or switch for an app's bar.",
              "",
            ],
            [
              <Code key="n0" copy>
                tabs[].count
              </Code>,
              "How many things the tab holds, muted after its name",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="tabs" />
    </Doc>
  );
}
