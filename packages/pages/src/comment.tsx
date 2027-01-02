import type { ReactNode } from "react";
import { Avatar } from "./avatar";
import { AfterName, Badge, type BadgeTone, type NameTag } from "./badge";
import type { StatusIconName } from "./status-icons";
import { say } from "./words";

export type CommentReply = {
  id: string;
  author: string;
  /** Their picture, before the name. Initials stand in where `src` is missing. */
  avatar?: { src?: string };
  /** Right after the name: what to know of them, as OOO. */
  tag?: NameTag;
  meta?: ReactNode;
  body: ReactNode;
};

/** A review comment anchored to an artifact or diff, with optional quote, status badge, replies and actions. */
export function Comment(props: {
  /** Who wrote it. */
  author: string;
  /** Their picture, before the name. Initials stand in where `src` is missing. */
  avatar?: { src?: string };
  /** Right after the name: what to know of them, as OOO. */
  tag?: NameTag;
  /** Quiet words after the name: a time, a cost. */
  meta?: ReactNode;
  /** A state after the name. */
  badge?: { tone: BadgeTone; label: string; /** How it stands, drawn before the words. */ mark?: StatusIconName };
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
        {props.avatar && <Avatar name={props.author} src={props.avatar.src} />}
        <span className="interspan-comment-author">{props.author}</span>
        <AfterName tag={props.tag} />
        {props.meta && <span className="interspan-comment-meta">{props.meta}</span>}
        {props.badge && <Badge tone={props.badge.tone} mark={props.badge.mark}>{props.badge.label}</Badge>}
      </header>
      {props.quote && <p className="interspan-comment-quote">“{props.quote}”</p>}
      <div className="interspan-comment-body">{props.children}</div>
      {props.replies && props.replies.length > 0 && (
        <div className="interspan-comment-replies">
          {props.replies.map((r) => (
            <div key={r.id} className="interspan-comment-reply">
              <div className="interspan-comment-head">
                {r.avatar && <Avatar name={r.author} src={r.avatar.src} />}
                <span className="interspan-comment-author">{r.author}</span>
                <AfterName tag={r.tag} />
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
