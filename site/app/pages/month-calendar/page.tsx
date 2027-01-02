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
      <Text>An event with <Code>drag</Code> is moved to another day by mouse, or with <Code>Alt</Code> and an arrow. It stands where it was put until the promise of <Code>onMove</Code> has settled, and goes back if that fails. Offer Undo in a <Link href="/pages/toast/" variant="inline">Toast</Link>. A finger rests on it first.</Text>
      <Text>For a whole year, use a <Link href="/pages/year-calendar/" variant="inline">YearCalendar</Link>.</Text>
      <Text>On a phone the titles stand small in the days. Give it <Code>onMonth</Code>, and the weeks scroll on without an end, and <Code>onDay</Code>, and a tap anywhere on a day opens it: an event there is too small to hit. Show the day in an <Link href="/pages/inspector/" variant="inline">Inspector</Link> with <Code>foot</Code>. Set <Code>fit="window"</Code> on the AppFrame, so the month ends at the window’s foot with the controls under it.</Text>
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
          ["onAdd", "Lets a day be pressed, or several drawn over by mouse or by a finger that rested. Gets the first and the last"],
          ["onMove", "Lets an event with drag be moved. Gets its id and its new first and last day"],
          ["onDay", "On a phone, opens the day that was tapped, yyyy-mm-dd"],
          ["onMonth", "On a phone, lets the weeks scroll on without an end. Gets the month that came into view, yyyy-mm, to give back as month"],
          ["returns", "Count it up to bring month back to its first week, as Today does"],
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
