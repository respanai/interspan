import { Code, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "How much happened, day by day or hour by hour.";

export const metadata = docMetadata("Heatmap", LEAD, "/pages/heatmap/");

export default function Page() {
  return (
    <Doc path="/pages/heatmap/" name="Heatmap" lead={LEAD}>
      <Section name="Days">
        <Example name="heatmap/basic" />
        <Text size="body">
          The year up to the latest row, with January named by its year. Give today a row even at 0. Where a year has no room, it opens at the latest weeks and scrolls sideways to the rest. In a Section with <Code>wide</Code> all of it shows.
        </Text>
      </Section>
      <Section name="A calendar year">
        <Example name="heatmap/year" />
        <Text size="body">
          January to December, with the days to come drawn bare. The last year stays the first choice, so a new year never opens on an empty chart.
        </Text>
      </Section>
      <Section name="Hours of the week">
        <Example name="heatmap/hours" />
      </Section>
      <Section name="A day to open">
        <Example name="heatmap/select" />
        <Text size="body">A finger picks nothing: a drag scrolls the page, and a tap shows the day’s numbers.</Text>
      </Section>
      <Section name="More than one thing">
        <Example name="heatmap/parts" />
      </Section>
      <Section name="Days off">
        <Example name="heatmap/off" />
      </Section>
      <Section name="Steps">
        <Text size="body">
          Steps go by rank among the cells above 0, so one huge day leaves the rest as they were: a quarter are teal, the next blue, then purple, then pink. The best twentieth take a legendary badge’s bands.
        </Text>
        <Text size="body">
          Charts people compare share a <Code>standard</Code> in place of it: at 4, a cell under 0.5 is teal, from 0.5 blue, from 1 purple, from 2 pink, and from 4 it takes the bands, whoever’s chart it is on.
        </Text>
        <Text size="body">
          Charts people compare share a <Code>standard</Code> in place of it: at 3, a cell under 1 is teal, from 1 purple, from 2 pink, and from 3 it takes the bands, whoever’s chart it is on.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="Heatmap"
          rows={[
            ["by", "day: a column for each week. hour: a line for each weekday"],
            ["data", "By day: day, value, and off, why nothing was due on it, such as Out of office. By hour: weekday from 0 for Sunday, hour from 0 to 23, value. One left out counts as 0. Left out while loading"],
            ["label", "What it counts, for screen readers"],
            ["format", "count, money, percent, duration, or a currency: { money: \"EUR\" }", "count"],
            ["parts", "What a value adds up: key, name. The tooltip lists those above 0 in place of the sum"],
<<<<<<< HEAD
            ["standard", "What a strong cell holds, one number for every chart people compare. Each step begins at half of the next, and from it on a cell takes the bands", "Cells are ranked among themselves"],
=======
            ["standard", "What a strong cell holds, one number for every chart people compare. Each third of it is a step, and from it on a cell takes the bands", "Cells are ranked among themselves"],
>>>>>>> origin/main
            ["loading", "Other rows are on their way: the ones drawn go faint and keep their place"],
            ["timeZone", "Where the rows are counted, such as \"UTC\". An hour is read with its zone, and a day where the TimeZone around it is another", "The TimeZone around it"],
            ["year", "By day: a calendar year, such as 2026, in place of the last year. data can hold more than one"],
            ["partial", "By day: the latest day is still running. It is outlined, and called so far"],
            ["onSelect", "A cell clicked, or Enter on the one in focus. Given its row. A finger only shows its numbers"],
          ]}
        />
      </Section>
      <Source name="heatmap" />
    </Doc>
  );
}
