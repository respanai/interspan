import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "The mark of a work item’s status, as issue trackers draw it.";
export const metadata = docMetadata("WorkStatus", LEAD, "/pages/work-status/");

export default function Page() {
  return <Doc path="/pages/work-status/" name="WorkStatus" lead={LEAD}>
    <Section name="Statuses"><Example name="workstatus/basic" /></Section>
    <Section name="Props"><Props
        of="WorkStatus"
        rows={[
          ["state", "triage, backlog, unstarted, started, completed, canceled, duplicate."],
          ["progress", "How full a started mark is, from 0 to 1. Half when left out."],
          ["color", "A color from your own data, as a hex value."],
        ]}
      /></Section>
    <Source name="work-board" />
  </Doc>;
}
