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
      <Text>Put it in an <Link href="/pages/app-frame/" variant="inline">AppFrame</Link> with <Code>fit</Code> to fill the window. Every month is six weeks of one height. Fewer events in a week have more lines each, and what a day has no room for is behind its <Code>+3</Code>. An <Link href="/pages/inspector/" variant="inline">Inspector</Link> beside it holds what is open.</Text>
      <Text>An event with <Code>drag</Code> is moved to another day by mouse, or with <Code>Alt</Code> and an arrow. It stands where it was put until the promise of <Code>onMove</Code> has settled, and goes back if that fails. Offer Undo in a <Link href="/pages/toast/" variant="inline">Toast</Link>. A finger scrolls, so keep the days in the event’s form too.</Text>
      <Text>For a whole year, use a <Link href="/pages/year-calendar/" variant="inline">YearCalendar</Link>.</Text>
      <Text>On a phone an event with an icon shows that alone. Give each one an icon there.</Text>
      <Text>To pick a day, use a <Link href="/pages/field/" variant="inline">Field</Link> of type date.</Text>
    </Section>
    <Section name="Props">
      <Props
        of="MonthCalendar"
        rows={[
          ["label", "Names the month for a screen reader"],
          ["month", "The month shown, yyyy-mm"],
          ["today", "Today where the reader is, yyyy-mm-dd: its number is filled, and what is over is quieter"],
          ["events", "What happens, in any order. See An event"],
          ["selected", "The id of the open event"],
          ["onOpen", "Opens an event, by id"],
          ["onAdd", "Lets a day be pressed, or several drawn over by mouse. Gets the first and the last."],
          ["onMove", "Lets an event with drag be moved. Gets its id and its new first and last day"],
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
            ["drag", "day: it can be put on another day. ends: also made longer or shorter"],
          ]}
        />
      </Part>
    </Section>
    <Source name="month-calendar" />
  </Doc>;
}
