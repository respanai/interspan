import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Reads data again, and says how old it is.";

export const metadata = docMetadata("Refresh", LEAD, "/pages/refresh/");

export default function Page() {
  return (
    <Doc path="/pages/refresh/" name="Refresh" lead={LEAD}>
      <Section name="Example">
        <Example name="refresh/basic" />
        <Text size="body">
          Its tooltip says the source and the age. The page runs the read and gives the button its <Code>state</Code>.
        </Text>
      </Section>
      <Section name="States">
        <Example name="refresh/states" />
        <Text size="body">No state changes its size. While it runs, the tooltip counts the time and presses do nothing.</Text>
      </Section>
      <Section name="Props">
        <Props
          of="Refresh"
          rows={[
            ["source", "Where the data comes from"],
            ["updated", "When it was last read. null: not yet"],
            ["state", "fresh, stale, running, failed", "fresh"],
            ["since", "When a running read began"],
            ["label", "Words on the button, for a slow sync. An icon without them"],
            ["onRefresh", "Reads it again, or tries again"],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Table
          columns={[{ name: "Do", nowrap: true }, { name: "Why" }]}
          rows={[
            ["Say why it failed on the page", "A phone has no hover. The button only offers another try."],
            ["Call it stale by its own pace", "An hour is old for payments and new for a price list."],
          ]}
        />
      </Section>
      <Source name="refresh" />
    </Doc>
  );
}
