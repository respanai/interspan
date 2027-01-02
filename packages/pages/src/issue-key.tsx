import { priorities } from "./priorities";
import { say } from "./words";

/** An issue of a tracker: its key, and how urgent it is from 1 (urgent) to 4 (low), 0 for none. */
export type Issue = { key: string; priority?: number };

/** How urgent an issue is, as bars. */
export const PriorityDrawing = (props: { value?: number }) => (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      {props.value === 1 ? <path fillRule="evenodd" d="M1 1h14v14H1zM7 3h2v6H7zm0 8h2v2H7z" /> : props.value ? (
        <>
          <path d="M2 9h3v5H2z" />
          <path d="M6.5 6h3v8h-3z" opacity={props.value <= 3 ? 1 : 0.25} />
          <path d="M11 2h3v12h-3z" opacity={props.value <= 2 ? 1 : 0.25} />
        </>
      ) : (
        <path d="M2 7h3v2H2zm4.5 0h3v2h-3zm4.5 0h3v2h-3z" />
      )}
    </svg>
);

/** An issue's key before its title, as trackers write it: how urgent it is as bars, then the key in mono. It is never cut
 * and makes no line taller. In Rows, a page's nav, Command and a Heading give `issue` instead, so the title stays the title. */
export function IssueKey(props: {
  /** As the tracker writes it: "ENG-12". */
  issueKey: string;
  /** 1 urgent, 2 high, 3 medium, 4 low, 0 none. Left out, no mark shows. */
  priority?: number;
}) {
  const label = () => say(priorities[props.priority ?? 0] ?? "No priority");
  return (
    <span className="interspan-issue-key">
      {props.priority === undefined ? null : (
        <span className="interspan-issue-priority" data-priority={props.priority} role={props.priority ? "img" : undefined} aria-label={props.priority ? label() : undefined} title={label()}>
          <PriorityDrawing value={props.priority} />
        </span>
      )}
      {props.issueKey}
    </span>
  );
}

/** What stands before a title that has an issue. */
export const BeforeTitle = (props: { issue?: Issue }) => props.issue ? <><span className="interspan-issue-lead"><IssueKey issueKey={props.issue.key} priority={props.issue.priority} /></span>{" "}</> : null;
