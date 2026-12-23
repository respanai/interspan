import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "./badge";
import { say } from "./words";

export type CommentReply = {
  id: string;
  author: string;
  meta?: ReactNode;
  body: ReactNode;
};

/** A review comment anchored to an artifact or diff, with optional quote, status badge, replies and actions. */
export function Comment(props: {
  /** Who wrote it. */
  author: string;
  /** Quiet words after the name: a time, a cost. */
  meta?: ReactNode;
  /** A state after the name. */
  badge?: { tone: BadgeTone; label: string };
  /** The words it is about. */
  quote?: string;
  /** The answers under it. */
  replies?: CommentReply[];
  /** Its buttons. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="interspan-comment" aria-label={say("Comment by {author}", { author: props.author })}>
      <header className="interspan-comment-head">
        <span className="interspan-comment-author">{props.author}</span>
        {props.meta && <span className="interspan-comment-meta">{props.meta}</span>}
        {props.badge && <Badge tone={props.badge.tone}>{props.badge.label}</Badge>}
      </header>
      {props.quote && <p className="interspan-comment-quote">“{props.quote}”</p>}
      <div className="interspan-comment-body">{props.children}</div>
      {props.replies && props.replies.length > 0 && (
        <div className="interspan-comment-replies">
          {props.replies.map((r) => (
            <div key={r.id} className="interspan-comment-reply">
              <div className="interspan-comment-head">
                <span className="interspan-comment-author">{r.author}</span>
                {r.meta && <span className="interspan-comment-meta">{r.meta}</span>}
              </div>
              <div className="interspan-comment-body">{r.body}</div>
            </div>
          ))}
        </div>
      )}
      {props.actions && <div className="interspan-comment-actions">{props.actions}</div>}
    </article>
  );
}
