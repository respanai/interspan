import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "When something was, or will be. The exact time is under the pointer.";

export const metadata = docMetadata("Time", LEAD, "/pages/time/");

export default function Page() {
  return (
    <Doc path="/pages/time/" name="Time" lead={LEAD}>
      <Section name="Formats">
        <Example name="time/basic" />
        <Text size="body">
          The words keep up with the clock. Up to 5 minutes ahead reads “just now”, as two clocks never agree.
        </Text>
      </Section>
      <Section name="Time zone">
        <Example name="time/zone" />
        <Text size="body">
          Put one <Code>TimeZone</Code> around the app. Charts follow it too. With none, times are in UTC, since a server can’t
          know where the reader is. A zone goes by its short name, PST or IST, or by its offset where it has none. A date with
          no hour is the same day in every zone.
        </Text>
      </Section>
      <Section name="Spans and no time">
        <Example name="time/span" />
      </Section>
      <Section name="Props">
        <Props
          of="Time"
          rows={[
            ["value", "A Date, milliseconds or text. Text with no zone is UTC"],
            ["format", "ago, day, moment", "ago"],
            ["short", "“2h ago”, for a narrow column"],
            ["until", "When it ended. The tooltip says both"],
            ["empty", "What stands where there is no time", "—"],
          ]}
        />
        <Part name="TimeZone">
          <Props
            of="TimeZone"
            rows={[
              ["name", "“UTC”, “America/Los_Angeles”"],
              ["children", "What is counted in it"],
            ]}
          />
        </Part>
      </Section>
      <Section name="Rules">
        <Table
          columns={[{ name: "Do", nowrap: true }, { name: "Why" }]}
          rows={[
            ["ago for how recent", "Last used, last synced. In a narrow column, short."],
            ["day for a date", "Renewals, invoices, anything read against a calendar."],
            ["moment for events", "In a long list, older rows need their own hour to be told apart."],
          ]}
        />
      </Section>
      <Source name="time" />
    </Doc>
  );
}
