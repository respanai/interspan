"use client";
import { useState } from "react";
import { Avatar, MonthCalendar } from "interspan/pages";

const rocket = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 1.5c2.5 1.5 3.5 4 3.5 7l-1.5 2H6l-1.5-2c0-3 1-5.5 3.5-7zM6 13.5h4" /></svg>;
const flag = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3.5 14.5v-12h9l-2 3.5 2 3.5h-9" /></svg>;

const planned = [
  { id: "pat", title: "Pat", detail: "Ask Jo about billing", first: "2026-12-09", last: "2026-12-15", drag: "ends" as const, icon: <Avatar name="Pat Kim" /> },
  { id: "search", title: "Search 2.0", first: "2026-12-10", last: "2026-12-10", drag: "day" as const, icon: rocket },
  { id: "teams", title: "100 teams", detail: "104", first: "2026-12-18", last: "2026-12-18", icon: flag, tone: "success" as const },
  { id: "speed", title: "Pages open in 1 s", detail: "1.4 s", first: "2026-12-18", last: "2026-12-18", icon: flag, tone: "error" as const },
  { id: "holiday", title: "Winter break", first: "2026-12-24", last: "2026-12-31", drag: "ends" as const },
];

export default function MonthCalendarBasic() {
  const [open, setOpen] = useState<string>();
  const [events, setEvents] = useState(planned);
  const move = (id: string, first: string, last: string) => setEvents(events.map((event) => (event.id === id ? { ...event, first, last } : event)));
  return (
    <MonthCalendar label="December 2026" month="2026-12" today="2026-12-16" events={events} selected={open} onOpen={setOpen} onMove={move} />
  );
}
