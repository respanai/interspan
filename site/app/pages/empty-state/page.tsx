import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "An empty screen with one clear next step.";
export const metadata = docMetadata("EmptyState", LEAD, "/pages/empty-state/");

export default function Page() {
  return <Doc path="/pages/empty-state/" name="EmptyState" lead={LEAD}>
    <Section name="First run"><Example name="emptystate/basic" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="title">title</Code>, "What is missing."],
      [<Code key="description">description</Code>, "What will be here, in a line."],
      [<Code key="action">action</Code>, "The one next step."],
      [<Code key="suggestions">suggestions</Code>, "Ways to start, one to a line: a label, an optional description and onSelect. Only what works right now."],
    ]} /></Section>
    <Source name="empty-state" />
  </Doc>;
}
