import { Show, type JSX } from "solid-js";

/** neutral for a plain tag. The others carry their meaning: error for what fails or destroys, warning for what changes,
 * attention for what waits on you, success for a good outcome, unread for new activity. */
export type BadgeTone = "neutral" | "success" | "attention" | "warning" | "error" | "unread";

/** What a status mark shows, as a ring that fills: idle is dotted, working turns, waiting is half full, review is three
 * quarters full, done holds a tick. failed holds an exclamation mark, and off is crossed out. */
export type StatusMarkName = "idle" | "working" | "waiting" | "review" | "done" | "failed" | "off";

const MARKS: Record<StatusMarkName, { hasRing: boolean; fill?: string; line?: string }> = {
  idle: { hasRing: false, line: "M8 1.75h.01M12.42 3.58h.01M14.25 8h.01M12.42 12.42h.01M8 14.25h.01M3.58 12.42h.01M1.75 8h.01M3.58 3.58h.01" },
  working: { hasRing: false, line: "M13.41 4.88A6.25 6.25 0 1 1 8 1.75" },
  waiting: { hasRing: true, fill: "M8 4.5a3.5 3.5 0 0 1 0 7z" },
  review: { hasRing: true, fill: "M8 8V4.5A3.5 3.5 0 1 1 4.5 8z" },
  done: { hasRing: true, line: "m5.25 8.25 2 2 3.5-4" },
  failed: { hasRing: true, line: "M8 4.9v3.6M8 11h.01" },
  off: { hasRing: true, line: "m3.75 12.25 8.5-8.5" },
};

/** A short tag beside a name: a state, a kind, a version. A word or two, never a sentence. `mono` for codes and methods. */
export function Badge(props: {
  /** What it means, which picks its color. */
  tone: BadgeTone;
  /** In the code font, for codes and versions. */
  mono?: boolean;
  /** How it stands, drawn before the words. */
  mark?: StatusMarkName;
  children: JSX.Element;
}) {
  return (
    <span class="interspan-badge" data-tone={props.tone} data-mono={props.mono ? "" : undefined}>
      <Show when={props.mark}>{(mark) => <MarkDrawing mark={mark()} />}</Show>
      {props.tone === "unread" ? <span class="interspan-visually-hidden">{props.children}</span> : props.children}
    </span>
  );
}

export type StatusTone = Exclude<BadgeTone, "unread">;

/** How a thing stands, in running text or a column of a table: a square in the color of what it means, then the words. A
 * color only for what someone should see: error for what failed or is blocked, warning for what needs a look, success for a
 * good outcome worth marking. neutral is the normal state, and steps back. In a page's title use a Badge. */
export function Status(props: {
  /** What it means, which picks its color. */
  tone: StatusTone;
  children: JSX.Element;
}) {
  return (
    <span class="interspan-status" data-tone={props.tone}>
      {props.children}
    </span>
  );
}

function MarkDrawing(props: { mark: StatusMarkName }) {
  return (
    <svg class="interspan-status-mark" data-mark={props.mark} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <Show when={MARKS[props.mark].hasRing}><circle cx="8" cy="8" r="6.25" /></Show>
      <path d={MARKS[props.mark].fill ?? MARKS[props.mark].line} fill={MARKS[props.mark].fill ? "currentColor" : undefined} stroke={MARKS[props.mark].fill ? "none" : undefined} />
    </svg>
  );
}

/** How a thing stands as a mark alone, where many stand in a column and the words would repeat: in a list grouped by status,
 * in a sidebar. Its label is read out, and shows when the pointer rests on it. With room for the words use a Badge with `mark`. */
export function StatusMark(props: {
  /** What it shows. */
  mark: StatusMarkName;
  /** What it means, which picks its color. */
  tone: StatusTone;
  /** The state in a word or two. */
  label: string;
}) {
  return (
    <span class="interspan-status-mark-box" data-tone={props.tone} role="img" aria-label={props.label} title={props.label}>
      <MarkDrawing mark={props.mark} />
    </span>
  );
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

// Color says what a call does to data: deleting is red, changing is orange, adding is green, reading is plain.
const METHOD_TONE: Record<HttpMethod, BadgeTone> = { GET: "neutral", POST: "success", PUT: "warning", PATCH: "warning", DELETE: "error", HEAD: "neutral", OPTIONS: "neutral" };

/** An HTTP method before an endpoint's address, in mono, colored by what it does to data. */
export function Method(props: {
  /** GET, POST and the rest. */
  method: HttpMethod;
}) {
  return (
    <Badge tone={METHOD_TONE[props.method]} mono>
      {props.method}
    </Badge>
  );
}
