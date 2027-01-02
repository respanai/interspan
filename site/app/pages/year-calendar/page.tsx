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
          ["onYear", "On a phone, lets a finger turn to the year before or after. Gets the year, yyyy"],
        ]}
      />
    </Section>
    <Source name="month-calendar" />
  </Doc>;
}
