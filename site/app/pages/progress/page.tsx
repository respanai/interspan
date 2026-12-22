import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "How far a body of work has come, part by part.";

export const metadata = docMetadata("Progress", LEAD, "/pages/progress/");

export default function Page() {
  return (
    <Doc path="/pages/progress/" name="Progress" lead={LEAD}>
      <Section name="Parts of a total">
        <Example name="progress/basic" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>label</Code>, "What is measured", "Required"],
            [<Code key="b" copy>parts</Code>, "name, value; in order, most done first", "Required"],
            [<Code key="c" copy>total</Code>, "All the work; what no part counts is left bare", "Required"],
            [<Code key="d" copy>rest</Code>, "The name of what is left: New, To review", "Not counted"],
            [<Code key="e" copy>note</Code>, "A muted line beside the total: About 12 min left", "None"],
          ]}
        />
      </Section>
      <Source name="progress" />
    </Doc>
  );
}
