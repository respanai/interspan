import { Show } from "solid-js";
import { Keyed } from "./keyed";
import { compact } from "./chart-format";
import { say } from "./words";

export type ProgressPart = { name: string; value: number };

/**
 * How far a body of work has come: done, started, not started. The parts stack along one bar in order, from ink to soft,
 * and what is left of the total is the bare track. Each part's count and share are named under it.
 */
export function Progress(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** The parts, in order, from ink to soft. */
  parts: ProgressPart[];
  /** All there is. */
  total: number;
  /** The name of what is left: "New", "To review". Not counted when left out. */
  rest?: string;
  /** A muted line beside the total, such as the time left at the current pace: "About 12 min left". */
  note?: string;
}) {
  const total = () => Math.max(props.total, 0);
  const counted = () => props.parts.reduce((sum, p) => sum + Math.max(p.value, 0), 0);
  const rest = () => Math.max(total() - counted(), 0);
  const shareOf = (n: number) => (total() > 0 ? n / total() : 0);
  const percent = (n: number) => `${Math.round(shareOf(n) * 100)}%`;
  const summary = () => props.parts.map((p) => `${p.name} ${compact(p.value, "count")}`).join(", ");
  return (
    <div class="interspan-progress">
      <div class="interspan-meter-head">
        <span class="interspan-meter-label">{props.label}</span>
        <span class="interspan-meter-value">
          <Show when={props.note}>
            <span class="interspan-progress-note">{props.note}</span>
          </Show>
          {compact(total(), "count")}
        </span>
      </div>
      <div
        class="interspan-progress-track"
        role="meter"
        aria-label={props.label}
        aria-valuemin={0}
        aria-valuemax={total()}
        aria-valuenow={Math.min(counted(), total())}
        aria-valuetext={say("{summary}, of {total}", { summary: summary(), total: compact(total(), "count") })}
      >
        <Keyed each={props.parts} by={(p) => p.name}>
          {(p, i) => <span class="interspan-progress-part" data-step={Math.min(i(), 2)} style={{ "inline-size": `${shareOf(Math.max(p().value, 0)) * 100}%` }} />}
        </Keyed>
      </div>
      <ul class="interspan-progress-key">
        <Keyed each={props.parts} by={(p) => p.name}>
          {(p, i) => (
            <li>
              <span class="interspan-progress-swatch" data-step={Math.min(i(), 2)} aria-hidden="true" />
              <span>{p().name}</span>
              <span class="interspan-progress-count">
                {compact(p().value, "count")} ({percent(p().value)})
              </span>
            </li>
          )}
        </Keyed>
        <Show when={rest() > 0}>
          <li>
            <span class="interspan-progress-swatch" data-step="rest" aria-hidden="true" />
            <span>{props.rest ?? say("Not counted")}</span>
            <span class="interspan-progress-count">
              {compact(rest(), "count")} ({percent(rest())})
            </span>
          </li>
        </Show>
      </ul>
    </div>
  );
}
