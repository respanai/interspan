// How a Refresh stands, in words. Plain functions, no framework, so every build shares them.

import { ageOf, elapsed, momentOf, type TimeValue } from "./time-words";
import { say } from "./words";

export type RefreshState =
  | {
      /** fresh (the default). stale: out of date, an orange mark. failed: the last read did not work, a red mark, and the button says Retry. running: a ring turns and presses do nothing. */
      state?: "fresh" | "stale" | "failed";
      since?: never;
    }
  | {
      state: "running";
      /** When this read began. The tooltip counts from it. */
      since?: TimeValue | null;
    };

/** The second line of its tooltip: how old the data is, or how long the read has run. Empty where nothing is known. */
export function sayFreshness({ state, since, updated, zone, now }: RefreshState & { updated?: TimeValue | null; zone: string | undefined; now: number }): string {
  if (state === "running") {
    const began = momentOf(since);
    return began ? say("Running for {time}", { time: elapsed(began.at, now) }) : say("Running");
  }
  const read = momentOf(updated);
  const age = read && ageOf(read, zone, now);
  if (state === "failed") return age ? say("Failed. Last updated {age}", { age }) : say("Failed");
  if (state === "stale") return age ? say("Updated {age}, out of date", { age }) : say("Out of date");
  return age ? say("Updated {age}", { age }) : updated === undefined ? "" : say("Not updated yet");
}
