import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A list of things, one per line: links to open, or rows to choose from beside their detail.";

export const metadata = docMetadata("Rows", LEAD, "/pages/rows/");

export default function Page() {
  return (
    <Doc path="/pages/rows/" name="Rows" lead={LEAD}>
      <Section name="Links">
        <Example name="rows/basic" />
      </Section>
      <Section name="Choose">
        <Example name="rows/choose" />
        <Text size="body">
          Give <Code>value</Code> and <Code>onChange</Code> instead of links, and the rows are chosen in place, as a list
          beside the chosen one&apos;s detail. Up, Down, Home and End move the choice, and the chosen row stays in view.
        </Text>
      </Section>
      <Section name="Open">
        <Example name="rows/open" />
        <Text size="body">
          Give each item an <Code>onOpen</Code> and the list a <Code>label</Code>, and every row is a button that opens
          something in place, such as a dialog. It has the same second line, count and badge, and nothing stays chosen.
        </Text>
      </Section>
      <Section name="Actions">
        <Example name="rows/actions" />
        <Text size="body">
          Give a row <Code>actions</Code> and they act on it without opening it, as Archive on a message. With a pointer
          they show over the row&apos;s end while it is pointed at or holds focus, so nothing moves. On touch a swipe toward
          the start shows them, and a swipe across most of the row does the first. An unread badge sits right after the
          title, and <Code>icon</Code> gives a row a mark of the page&apos;s own.
        </Text>
      </Section>
      <Section name="Across">
        <Example name="rows/across" />
        <Text size="body">
          For many rows to scan, as an inbox, add <Code>across</Code>. Each row is one line in columns, so names line up
          under names and times under times. The unread mark hangs before the title. A list under 560 wide folds each row in
          two.
        </Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                href
              </Code>,
              "Where the line goes.",
              "Required",
            ],
            [
              <Code key="2" copy>
                title
              </Code>,
              "What it is.",
              "Required",
            ],
            [
              <Code key="3" copy>
                lead
              </Code>,
              "A date or a number, before the title.",
              "None",
            ],
            [
              <Code key="4" copy>
                trail
              </Code>,
              "A category or a place at the end; a count when choosing.",
              "None",
            ],
            ...(
              [
                ["label", "Choose and open: what the list is, read out.", "Required"],
                ["value", "Choose: the chosen row's value. Each item has its own value instead of href.", "Required"],
                ["onChange", "Choose: runs with a row's value when it is chosen.", "Required"],
                ["description", "Choose and open: a second line under the title.", "None"],
                ["compact", "Choose and open: shorten the second line with an ellipsis to keep the status beside the title. If a title still needs more room, every status moves below its row.", "Off"],
                ["badge", "Choose and open: a state at the end, as { tone, label }.", "None"],
                ["brand", "Choose and open: a BrandMark name, leading the row, such as the channel it came from. Rows without one keep its room.", "None"],
                ["across", "Open: each row on one line, in columns.", "Off"],
                ["topic", "Open, across: leads the description in ink, such as a subject.", "None"],
                ["note", "Open, across: a word in a column of its own before the trail. Hidden when the list folds.", "None"],
                ["expanded", "Open: whether the row's own list is open under it.", "None"],
                ["onOpen", "Open: runs when the row is pressed. Each item has an id instead of href.", "Required"],
              ] as const
            ).map(([name, values, fallback]) => [
              <Code key={name} copy>
                {name}
              </Code>,
              values,
              fallback,
            ]),
          ]}
        />
      </Section>
      <Source name="rows" />
    </Doc>
  );
}
