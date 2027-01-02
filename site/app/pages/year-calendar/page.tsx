import { Code, Link, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "A year in twelve small months, with the days that hold something marked.";
export const metadata = docMetadata("YearCalendar", LEAD, "/pages/year-calendar/");

export default function Page() {
  return <Doc path="/pages/year-calendar/" name="YearCalendar" lead={LEAD} wide>
    <Section name="A year"><Example name="yearcalendar/basic" /></Section>
    <Section name="Use">
      <Text>It takes the same <Code>events</Code> as a <Link href="/pages/month-calendar/" variant="inline">MonthCalendar</Link>, which a press on a month should open. A day with several events shows the tone that most needs a look: error, then warning, then success.</Text>
      <Text>Give it <Code>onYear</Code>, and the years scroll on without an end, each under its name. Show the year it gives you as the title of an <Link href="/pages/app-frame/" variant="inline">AppFrame</Link> with <Code>fit="window"</Code>, which gives it a height to scroll in.</Text>
    </Section>
    <Section name="Props">
      <Props
        of="YearCalendar"
        rows={[
          ["label", "Names the year for a screen reader"],
          ["year", "The year shown, yyyy"],
          ["today", "Today where the reader is, yyyy-mm-dd: its number is filled"],
          ["events", "The same as a MonthCalendar’s"],
          ["onOpen", "Opens a month. Gets it as yyyy-mm"],
          ["onYear", "Lets the years scroll on without an end. Gets the year that came into view, yyyy, to give back as year"],
          ["returns", "Count it up to bring year back to its first month, as Today does"],
        ]}
      />
    </Section>
    <Source name="month-calendar" />
  </Doc>;
}
