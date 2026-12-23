// The words and the moments of a picked span. A day is yyyy-mm-dd; by the hour a moment is yyyy-mm-ddThh:mm, as a clock on
// the wall reads, in whatever zone the page shows its times in.

import { say, sayDate } from "./words";

const formatDay = (iso: string) => sayDate(new Date(`${iso.slice(0, 10)}T00:00:00Z`), { month: "short", day: "numeric", timeZone: "UTC" });
const formatTime = (time: string) => sayDate(new Date(`2000-01-01T${time}:00Z`), { hour: "numeric", minute: "2-digit", timeZone: "UTC" });

/** Dec 1 to Dec 13. By the hour: Dec 1, 2:00 PM to Dec 2, 9:00 AM, and one day is named once: Dec 1, 2:00 PM to 6:00 PM. */
export function spanWords(from: string, to: string) {
  const [a, b] = [from.slice(11, 16), to.slice(11, 16)];
  if (!a || !b) return say("{from} to {to}", { from: formatDay(from), to: formatDay(to) });
  return say("{from} to {to}", { from: `${formatDay(from)}, ${formatTime(a)}`, to: `${from.slice(0, 10) === to.slice(0, 10) ? "" : `${formatDay(to)}, `}${formatTime(b)}` });
}

/** The two moments of a span as its calendar and its two times hold them. */
export const spanParts = (from: string, to: string) => ({
  from: from.slice(0, 10),
  to: to.slice(0, 10),
  fromTime: from.slice(11, 16) || "00:00",
  toTime: to.slice(11, 16) || "23:59",
});

/** The day picked on the calendar becomes an end of the span: the first starts it, the second ends it, in either order. */
export function pickEnd(picked: string, from: string, to: string) {
  if (from === "" || to !== "") return { from: picked, to: "" };
  return picked < from ? { from: picked, to: from } : { from, to: picked };
}
