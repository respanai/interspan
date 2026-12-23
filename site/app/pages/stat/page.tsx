import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "One number, and how it moved.";

export const metadata = docMetadata("Stat", LEAD, "/pages/stat/");

export default function Page() {
  return (
    <Doc path="/pages/stat/" name="Stat" lead={LEAD}>
      <Section name="A row">
        <Example name="stat/row" />
      </Section>
      <Section name="Words and links">
        <Example name="stat/words" />
        <Text size="body">
          <Code>note</Code> says what is behind the number. With <Code>href</Code> the whole stat is a link to its rows. The last one
          is loading: its place is kept.
        </Text>
      </Section>
      <Section name="A definition, and a note that links">
        <Example name="stat/help" />
      </Section>
      <Section name="Change">
        <Example name="stat/change" />
        <Text size="body">
          The same change on its own, for a table or a chart’s head. From ten times over it reads as a multiple. A rate moves in
          points.
        </Text>
      </Section>
      <Section name="Props">
        <Props
        of="Stat"
        rows={[
          ["label", "What the number is"],
          ["value", "The number, or a word. Left out while loading"],
          ["mark", "A ProviderLogo or an icon before a value that is a name"],
          ["help", "What the label means, under the pointer or in focus"],
          ["muted", "Nothing to count: the value in gray"],
          ["tone", "warning, error: the number itself is bad, as a balance under zero is"],
          ["format", "count, money, percent, duration, or a currency: { money: \"EUR\" }", "count"],
          ["previous", "The same measure, the period before. null keeps its line while loading"],
          ["goodWhen", "up, down, neither", "up"],
          ["trend", "The values that led here"],
          ["note", "A few words under the number. Without href it can hold a Link or a Time"],
          ["href", "The page with its rows"],
        ]}
      />
      </Section>
      <Section name="Change props">
        <Props
        of="Change"
        rows={[
          ["value", "The share it moved by: 0.175 is +17.5%. Nothing shows without one"],
          ["unit", "percent, points", "percent"],
          ["goodWhen", "up, down, neither", "up"],
          ["against", "Read out after it", "the period before"],
        ]}
      />
      </Section>
      <Source name="stat" />
    </Doc>
  );
}
