import { Code, Link, Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props, Shape } from "@/components/props";

const LEAD = "A month as a page, with everything on it written out: time off, launches, holidays, goals.";
export const metadata = docMetadata("MonthCalendar", LEAD, "/pages/month-calendar/");

export default function Page() {
  return <Doc path="/pages/month-calendar/" name="MonthCalendar" lead={LEAD} wide>
    <Section name="A month"><Example name="monthcalendar/basic" /></Section>
    <Section name="Use">
      <Text>Put it in an <Link href="/pages/app-frame/" variant="inline">AppFrame</Link> with <Code>fit</Code> to fill the window. The weeks share its height, and a full week grows. An <Link href="/pages/inspector/" variant="inline">Inspector</Link> beside it holds what is open.</Text>
      <Text>On a phone an event with an icon shows that alone. Give each one an icon there.</Text>
      <Text>To pick a day, use a <Link href="/pages/field/" variant="inline">Field</Link> of type date.</Text>
    </Section>
    <Section name="Props">
      <Props
        of="MonthCalendar"
        rows={[
          ["label", "Names the month for a screen reader"],
          ["month", "The month shown, yyyy-mm"],
          ["today", "Today where the reader is, yyyy-mm-dd: its number is filled"],
          ["events", "What happens, in any order. See An event"],
          ["selected", "The id of the open event"],
          ["onOpen", "Opens an event, by id"],
          ["onAdd", "Lets a day be pressed. Gets the day."],
        ]}
      />
      <Part name="An event">
        <Shape
          name="Part"
          rows={[
            ["id, title", "What it is", "Required"],
            ["first, last", "Its first and last day, yyyy-mm-dd: the same for one day", "Required"],
            ["detail", "A quieter line under the title"],
            ["icon", "What kind it is: an icon or an Avatar"],
            ["tone", "neutral, success, warning, error: how it went"],
          ]}
        />
      </Part>
    </Section>
    <Source name="month-calendar" />
  </Doc>;
}
