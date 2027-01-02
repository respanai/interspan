import { PresenceMap, type PresenceSpan } from "interspan/charts";

const MINUTE = 60_000;
const spans = Array.from({ length: 26 }, (_, day): PresenceSpan[] => {
  if (day % 7 === 6) return [];
  const midnight = Date.UTC(2026, 11, 7 + day, 8);
  const starts = [545, 650, 760, 850, 960, 1060, ...(day % 3 ? [] : [1290])];
  return starts.slice(0, day % 7 === 5 ? 3 : undefined).map((minute, i) => {
    const from = midnight + (minute + ((day * 17 + i * 11) % 19)) * MINUTE;
    return { start: from, end: from + (10 + ((day * 29 + i * 37) % 60)) * MINUTE };
  });
}).flat();

export default function PresenceMapBasic() {
  return <PresenceMap label="When Ada works" first="2026-12-07" last="2027-01-01" data={spans} timeZone="America/Los_Angeles" />;
}
