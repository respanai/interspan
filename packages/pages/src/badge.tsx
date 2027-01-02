import type { CSSProperties, ReactNode } from "react";
import { StatusIcon } from "./status-icon";
import { statusColor, type StatusIconName } from "./status-icons";

/** neutral for a plain tag. The others carry their meaning: error for what fails or destroys, warning for what changes,
 * attention for what waits on you, success for a good outcome, unread for new activity. */
export type BadgeTone = "neutral" | "success" | "attention" | "warning" | "error" | "unread";

/** A short tag beside a name: a state, a kind, a version. A word or two, never a sentence. `mono` for codes and methods. */
export function Badge(props: {
  /** What it means, which picks its color. */
  tone: BadgeTone;
  /** In the code font, for codes and versions. */
  mono?: boolean;
  /** How it stands, drawn before the words. */
  mark?: StatusIconName;
  /** A color from the data source, for the mark, in place of the tone's, with the fill tinted to match: one a person chose for this state elsewhere. Only three or six hex
   * digits with a leading # are accepted. */
  color?: string;
  children: ReactNode;
}) {
  return (
    <span className="interspan-badge" data-tone={props.tone} data-mono={props.mono ? "" : undefined} data-color={statusColor(props.color) ? "" : undefined} style={statusColor(props.color) as CSSProperties}>
      {props.mark ? <StatusIcon name={props.mark} /> : null}
      {props.tone === "unread" ? <span className="interspan-visually-hidden">{props.children}</span> : props.children}
    </span>
  );
}

export type StatusTone = Exclude<BadgeTone, "unread">;

/** What to know of someone wherever their name stands, such as OOO: a tag right after the name, never at the end of its line. */
export type NameTag = { tone: StatusTone; label: string };

/** A NameTag as it stands after a name. It keeps its width when the name is cut, and makes no line taller. */
export const AfterName = (props: { tag?: NameTag }) => (props.tag ? <span className="interspan-after-name"><Badge tone={props.tag.tone}>{props.tag.label}</Badge></span> : null);

/** How a thing stands, in running text or a column of a table: a square in the color of what it means, then the words. A
 * color only for what someone should see: error for what failed or is blocked, warning for what needs a look, success for a
 * good outcome worth marking. neutral is the normal state, and steps back. In a page's title use a Badge. */
export function Status(props: {
  /** What it means, which picks its color. */
  tone: StatusTone;
  children: ReactNode;
}) {
  return (
    <span className="interspan-status" data-tone={props.tone}>
      {props.children}
    </span>
  );
}

/** How a thing stands as a mark alone, where many stand in a column and the words would repeat: in a list grouped by status,
 * in a sidebar. Its label is read out, and shows when the pointer rests on it. With room for the words use a Badge with `mark`. */
export function StatusMark(props: {
  /** What it shows. */
  mark: StatusIconName;
  /** What it means, which picks its color. */
  tone: StatusTone;
  /** A color from the data source, in place of the tone's: one a person chose for this state elsewhere. Only three or six hex
   * digits with a leading # are accepted. */
  color?: string;
  /** The state in a word or two. */
  label: string;
}) {
  return (
    <span className="interspan-status-mark-box" data-tone={props.tone} style={statusColor(props.color) as CSSProperties} role="img" aria-label={props.label} title={props.label}>
      <StatusIcon name={props.mark} />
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
