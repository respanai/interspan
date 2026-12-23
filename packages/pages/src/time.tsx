"use client";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { AGES, machineTime, momentOf, onTick, sayTime, type TimeFormat, type TimeValue } from "./time-words";
import { useTimeZone } from "./time-zone";
import { Tooltip } from "./tooltip";

/** What a ticking part says now, read again at a pace. The part is drawn again only when its words change. */
export function useTicking(pace: number, read: () => string): string {
  const listen = useCallback((tell: () => void) => (pace ? onTick(pace, tell) : () => {}), [pace]);
  return useSyncExternalStore(listen, read, read);
}

/**
 * A time in words, with the exact time and its zone under the pointer. It keeps up with the clock while the page is open.
 * Its zone is the TimeZone around it, and UTC where there is none, so a server and every browser write the same words.
 */
export function Time(
  props: {
    /** A Date, milliseconds or text: "2026-11-03T18:56:00Z". Text with no zone is UTC. "2026-11-03" is that day in every zone. */
    value: TimeValue | null | undefined;
    /** When it ended, for a span. The tooltip says both. */
    until?: TimeValue | null;
    /** What stands where there is no time: "Never". */
    empty?: string;
  } & (
    | {
        /** ago (the default): "2 hours ago". day: "Nov 3, 2026". moment: ago within a day, then "Oct 27, 6:56 PM", with the year when it isn't this one. */
        format?: Exclude<TimeFormat, "day">;
        /** "2h ago", for a narrow column. */
        short?: boolean;
      }
    | { format: "day"; short?: never }
  ),
) {
  const zone = useTimeZone();
  const { value, format = "ago", short } = props;
  const time = momentOf(value);
  const until = momentOf(props.until);
  // Read as one string, so the clock draws nothing again until the words differ.
  const said = useTicking(time && format !== "day" ? AGES : 0, () => (time ? JSON.stringify(sayTime(time, { format, short, until, zone, now: Date.now() })) : ""));
  const { text, exact, age } = said ? (JSON.parse(said) as ReturnType<typeof sayTime>) : { text: "" };
  // A page made a while ago says how long ago it was then. React keeps those words, so they are set right once it wakes.
  const ref = useRef<HTMLTimeElement>(null);
  useEffect(() => {
    if (ref.current && ref.current.textContent !== text) ref.current.textContent = text;
  }, [text]);

  if (!time || value === null || value === undefined) return <span className="interspan-time" data-empty="">{props.empty ?? "—"}</span>;
  const words = (
    <time ref={ref} className="interspan-time" dateTime={machineTime(value, time)} suppressHydrationWarning>
      {text}
    </time>
  );
  return exact ? (
    <Tooltip content={exact} detail={age}>
      {words}
    </Tooltip>
  ) : (
    words
  );
}
