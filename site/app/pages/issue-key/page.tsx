import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "An issue’s key before its title, with how urgent it is.";
export const metadata = docMetadata("IssueKey", LEAD, "/pages/issue-key/");

export default function Page() {
  return <Doc path="/pages/issue-key/" name="IssueKey" lead={LEAD}>
    <Section name="Before a title"><Example name="issuekey/basic" /></Section>
    <Section name="In a list"><Example name="issuekey/rows" /></Section>
    <Section name="Props"><Props
        of="IssueKey"
        rows={[
          ["issueKey", "The key as the tracker writes it."],
          ["priority", "1 urgent, 2 high, 3 medium, 4 low, 0 none. Left out, no mark shows."],
        ]}
      /></Section>
    <Source name="issue-key" />
  </Doc>;
}
