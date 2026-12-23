import type { ReactNode } from "react";
import { Avatar } from "./avatar";

export type MessageRole = "user" | "assistant" | "system";

/** One turn in an agent conversation: a person, the agent, or the system. Actions stay quiet until hover or focus. */
export function Message(props: {
  /** Who speaks: a person, the agent or the system. */
  role: MessageRole;
  /** Who wrote it. */
  author: string;
  /** A word after the name: a model, a role. */
  tag?: string;
  /** Quiet words after the name: a time, a cost. */
  meta?: string;
  /** Its buttons. */
  actions?: ReactNode;
  /** Steps back, as a message that was replaced. */
  dimmed?: boolean;
  /** The words are plain text, so their line breaks are kept. */
  plain?: boolean;
  children: ReactNode;
}) {
  const kind = props.role === "user" ? "person" : props.role === "assistant" ? "agent" : "system";
  return (
    <article
      className="interspan-message"
      data-role={props.role}
      data-dimmed={props.dimmed ? "true" : undefined}
    >
      <header className="interspan-message-head">
        <span className="interspan-message-who">
          <Avatar name={props.author} kind={kind} size="small" />
          <span className="interspan-message-author">{props.author}</span>
          {props.tag && <span className="interspan-message-tag">{props.tag}</span>}
          {props.meta && <span className="interspan-message-meta">{props.meta}</span>}
        </span>
        {props.actions && <span className="interspan-message-actions">{props.actions}</span>}
      </header>
      <div className="interspan-message-body" data-plain={props.plain ? "true" : undefined}>
        {props.children}
      </div>
    </article>
  );
}
