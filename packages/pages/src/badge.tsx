import type { ReactNode } from "react";

/** neutral for a plain tag. The others carry their meaning: error for what fails or destroys, warning for what changes,
 * success for a good outcome, unread for new activity. */
export type BadgeTone = "neutral" | "success" | "warning" | "error" | "unread";

/** A short tag beside a name: a state, a kind, a version. A word or two, never a sentence. `mono` for codes and methods. */
export function Badge(props: { tone: BadgeTone; mono?: boolean; children: ReactNode }) {
  return (
    <span className="interspan-badge" data-tone={props.tone} data-mono={props.mono ? "" : undefined}>
      {props.tone === "unread" ? <span className="interspan-visually-hidden">{props.children}</span> : props.children}
    </span>
  );
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

// Color says what a call does to data: deleting is red, changing is orange, adding is green, reading is plain.
const METHOD_TONE: Record<HttpMethod, BadgeTone> = { GET: "neutral", POST: "success", PUT: "warning", PATCH: "warning", DELETE: "error", HEAD: "neutral", OPTIONS: "neutral" };

/** An HTTP method before an endpoint's address, in mono, colored by what it does to data. */
export function Method(props: { method: HttpMethod }) {
  return (
    <Badge tone={METHOD_TONE[props.method]} mono>
      {props.method}
    </Badge>
  );
}
