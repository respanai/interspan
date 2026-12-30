import { compact } from "./chart-format";
import { say } from "./words";
import { keysOf } from "./keys";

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
  const keys = keysOf(props.parts.map((part) => part.name));
  const total = Math.max(props.total, 0);
  const counted = props.parts.reduce((sum, p) => sum + Math.max(p.value, 0), 0);
  const rest = Math.max(total - counted, 0);
  const shareOf = (n: number) => (total > 0 ? n / total : 0);
  const percent = (n: number) => `${Math.round(shareOf(n) * 100)}%`;
  const summary = props.parts.map((p, i) => `${p.name} ${compact(p.value, "count")}`).join(", ");
  return (
    <div className="interspan-progress">
      <div className="interspan-meter-head">
        <span className="interspan-meter-label">{props.label}</span>
        <span className="interspan-meter-value">
          {props.note ? <span className="interspan-progress-note">{props.note}</span> : null}
          {compact(total, "count")}
        </span>
      </div>
      <div
        className="interspan-progress-track"
        role="meter"
        aria-label={props.label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(counted, total)}
        aria-valuetext={say("{summary}, of {total}", { summary, total: compact(total, "count") })}
      >
        {props.parts.map((p, i) => (
          <span key={keys[i]} className="interspan-progress-part" data-step={Math.min(i, 2)} style={{ inlineSize: `${shareOf(Math.max(p.value, 0)) * 100}%` }} />
        ))}
      </div>
      <ul className="interspan-progress-key">
        {props.parts.map((p, i) => (
          <li key={keys[i]}>
            <span className="interspan-progress-swatch" data-step={Math.min(i, 2)} aria-hidden="true" />
            <span>{p.name}</span>
            <span className="interspan-progress-count">
              {compact(p.value, "count")} ({percent(p.value)})
            </span>
          </li>
        ))}
        {rest > 0 ? (
          <li>
            <span className="interspan-progress-swatch" data-step="rest" aria-hidden="true" />
            <span>{props.rest ?? say("Not counted")}</span>
            <span className="interspan-progress-count">
              {compact(rest, "count")} ({percent(rest)})
            </span>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
