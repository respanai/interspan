import { PresenceMap, type PresenceSpan } from "interspan/charts";

const MINUTE = 60_000;
const spans = Array.from({ length: 26 }, (_, day): PresenceSpan[] => {
  if (day % 7 === 6) return [];
  const midnight = Date.UTC(2026, 11, 7 + day, 8);
  const starts = [545, 640, 705, 800, 850, 930, 1010, 1085, ...(day % 3 ? [] : [1270, 1330])];
  return starts.slice(0, day % 7 === 5 ? 3 : undefined).flatMap((minute, i) => {
    const from = midnight + (minute + ((day * 17 + i * 11) % 19)) * MINUTE;
    const end = from + (12 + ((day * 13 + i * 23) % 26)) * MINUTE;
    return [
      { start: from, end, presence: "active" },
      { start: end, end: end + ((day * 5 + i * 7) % 12) * MINUTE, presence: "away" },
    ];
  });
}).flat();

export default function PresenceMapBasic() {
  return <PresenceMap label="When Ada works" first="2026-12-07" last="2027-01-01" data={spans} timeZone="America/Los_Angeles" />;
}
