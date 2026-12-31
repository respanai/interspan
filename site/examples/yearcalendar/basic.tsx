"use client";
import { useState } from "react";
import { Text, YearCalendar } from "interspan/pages";

const events = [
  { id: "offsite", title: "Offsite", first: "2026-03-09", last: "2026-03-13" },
  { id: "search", title: "Search 2.0", first: "2026-06-10", last: "2026-06-10" },
  { id: "teams", title: "100 teams", first: "2026-09-30", last: "2026-09-30", tone: "success" as const },
  { id: "speed", title: "Pages open in 1 s", first: "2026-10-15", last: "2026-10-15", tone: "error" as const },
  { id: "holiday", title: "Winter break", first: "2026-12-24", last: "2026-12-31" },
];

export default function YearCalendarBasic() {
  const [month, setMonth] = useState("2026-12");
  return (
    <>
      <YearCalendar label="2026" year="2026" today="2026-12-16" events={events} onOpen={setMonth} />
      <Text tone="secondary">Opened: {month}</Text>
    </>
  );
}
