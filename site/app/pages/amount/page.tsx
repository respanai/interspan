import { Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A short number. The exact one is under the pointer.";

export const metadata = docMetadata("Amount", LEAD, "/pages/amount/");

export default function Page() {
  return (
    <Doc path="/pages/amount/" name="Amount" lead={LEAD}>
      <Section name="In a table">
        <Example name="amount/basic" />
        <Text size="body">
          A screen reader says the exact number. One that is already exact, as 840, has no tooltip. A tiny one
          never reads as none: {"<"}0.1%, with 0.042% in the tooltip.
        </Text>
      </Section>
      <Section name="In a sentence">
        <Example name="amount/sentence" />
      </Section>
      <Section name="Props">
        <Props
          of="Amount"
          rows={[
            ["value", "The number. A percent is a share, a duration is in milliseconds"],
            ["format", 'count, money, percent, duration, or a currency: { money: "EUR" }', "count"],
            ["unit", "What is counted, after the exact number: “requests”"],
            ["empty", "What stands where there is no number", "—"],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Table
          columns={[{ name: "Do", nowrap: true }, { name: "Why" }]}
          rows={[
            ["Align a column at its end", "Numbers compare by their last digit."],
            ["Say 0 when it is 0", "The dash is for a number nobody has."],
          ]}
        />
      </Section>
      <Source name="amount" />
    </Doc>
  );
}
