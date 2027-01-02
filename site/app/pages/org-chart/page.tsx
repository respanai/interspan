import { Code, Link, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "Who reports to whom, joined by lines.";
export const metadata = docMetadata("OrgChart", LEAD, "/pages/org-chart/");

export default function Page() {
  return <Doc path="/pages/org-chart/" name="OrgChart" lead={LEAD} wide>
    <Section name="A team"><Example name="orgchart/basic" /></Section>
    <Section name="Who leads together"><Example name="orgchart/together" /></Section>
    <Section name="With a card"><Example name="orgchart/card" /></Section>
    <Section name="Use">
      <Text>Each <Code>person</Code> is a large <Link href="/pages/avatar/" variant="inline">Avatar</Link> with the name and the role. The lines meet its picture. All of it is one thing to press: an <Code>href</Code> opens their page, and a <Link href="/pages/profile-card/" variant="inline">PressCard</Link> around it, without an <Code>href</Code>, opens their card. In a narrow place, such as a phone, the chart is one list with each level set in.</Text>
    </Section>
    <Section name="Props">
      <Props
        of="OrgChart"
        rows={[
          ["label", "Names the chart for a screen reader"],
          ["people", "Who stands at the top, in order: one person, or those who lead together in one row. Each has an id, a person, an href that opens their page, and reports of the same shape"],
        ]}
      />
    </Section>
    <Source name="org-chart" />
  </Doc>;
}
