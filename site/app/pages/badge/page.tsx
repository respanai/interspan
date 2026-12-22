import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A short tag beside a name, and the method before an endpoint.";

export const metadata = docMetadata("Badge", LEAD, "/pages/badge/");

export default function Page() {
  return (
    <Doc path="/pages/badge/" name="Badge" lead={LEAD}>
      <Section name="Badge">
        <Example name="badge/basic" />
        <p>Use <Code>unread</Code> with a short screen reader label such as Unread. A blue square marks new activity. Navigation and Rows also emphasize the title.</p>
      </Section>
      <Section name="Status">
        <Example name="badge/status" />
      </Section>
      <Section name="Method colors">
        <Table
          columns={[{ name: "Method", nowrap: true }, { name: "Color" }]}
          rows={[
            ["GET, HEAD, OPTIONS", "Plain: reading changes nothing."],
            ["POST", "Green: it adds."],
            ["PUT, PATCH", "Orange: it changes what is there."],
            ["DELETE", "Red: it destroys."],
          ]}
        />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="0" copy>tone</Code>, "neutral, success, warning, error, unread", "Required"],
            [<Code key="1" copy>mono</Code>, "For codes and versions.", "false"],
            [<Code key="status" copy>Status</Code>, "tone: neutral, success, warning, error. For a column or running text.", "Required"],
            [<Code key="2" copy>method</Code>, "Method only: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS", "Required"],
          ]}
        />
      </Section>
      <Source name="badge" />
    </Doc>
  );
}
