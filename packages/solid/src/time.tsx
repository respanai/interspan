import { createEffect, createMemo, createSignal, onCleanup, onMount, Show } from "solid-js";
import { AGES, machineTime, momentOf, onTick, sayTime, type TimeFormat, type TimeValue } from "./time-words";
import { useTimeZone } from "./time-zone";
import { Tooltip } from "./tooltip";

/** The time now, read again at a pace while there is one. */
export function createNow(pace: () => number): () => number {
  const [now, setNow] = createSignal(Date.now());
  createEffect(() => {
    if (!pace()) return;
    setNow(Date.now());
    onCleanup(onTick(pace(), () => setNow(Date.now())));
  });
  return now;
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
  const time = createMemo(() => momentOf(props.value));
  const now = createNow(() => (time() && props.format !== "day" ? AGES : 0));
  const said = createMemo(() => {
    const at = time();
    return at && sayTime(at, { format: props.format ?? "ago", short: props.short, until: momentOf(props.until), zone: zone(), now: now() });
  });
  const text = createMemo(() => said()?.text ?? "");
  const Words = () => {
    let el: HTMLTimeElement | undefined;
    // A page made a while ago says how long ago it was then. Its words are set right once it wakes.
    onMount(() => {
      if (el && el.textContent !== text()) el.textContent = text();
    });
    return (
      <time ref={(it) => (el = it)} class="interspan-time" dateTime={machineTime(props.value ?? "", time() ?? { at: 0, isDay: false })}>
        {text()}
      </time>
    );
  };
  return (
    <Show when={time()} fallback={<span class="interspan-time" data-empty="">{props.empty ?? "—"}</span>}>
      <Show when={said()?.exact !== undefined} fallback={<Words />}>
        <Tooltip content={said()?.exact ?? ""} detail={said()?.age}>
          <Words />
        </Tooltip>
      </Show>
    </Show>
  );
}
