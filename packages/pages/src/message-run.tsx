import type { ReactNode } from "react";
import { Avatar } from "./avatar";
import type { MessageRole } from "./message";

export type MessageRunProps = {
  role: MessageRole;
  /** Display label, such as You or Claude Code. */
  author: string;
  authorHref?: string;
  /** Stable person or agent name for the avatar, independent of the display label. */
  identity?: string;
  avatarSrc?: string;
  /** Omit the avatar and its column while retaining the linked author and tag. */
  hideAvatar?: boolean;
  /** Omit the avatar, author and tag. The run keeps its accessible speaker name. */
  hideSender?: boolean;
  tag?: string;
  /** Full tag value when its visible label is shortened. */
  tagTitle?: string;
  /** Decorative mark grouped with the tag, such as a model provider. */
  tagIcon?: ReactNode;
  /** Source label, such as the workspace and account that ran this turn. */
  source?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  dimmed?: boolean;
  /** plain is an open conversation; bubble gives a person's turn a quiet wash and aligns it to the end. */
  variant?: "plain" | "bubble";
  children: ReactNode;
};

/** Consecutive messages from one speaker, with one identity and no rules between messages. */
export function MessageRun(props: MessageRunProps) {
  const kind = props.role === "user" ? "person" : props.role === "assistant" ? "agent" : "system";
  return (
    <article
      className="interspan-message-run"
      data-role={props.role}
      data-variant={props.variant ?? "plain"}
      data-dimmed={props.dimmed ? "true" : undefined}
      data-hide-avatar={props.hideAvatar || props.hideSender ? "" : undefined}
      aria-label={props.hideSender ? props.author : undefined}
    >
      {!props.hideSender && !props.hideAvatar ? (
        <span className="interspan-message-run-avatar"><Avatar src={props.avatarSrc} name={props.identity ?? props.author} kind={kind} size="small" /></span>
      ) : null}
      <div className="interspan-message-run-main">
        {!props.hideSender || props.meta || props.actions ? (
          <header className="interspan-message-run-head">
            <span className="interspan-message-run-who">
              {!props.hideSender ? <>
                <span className="interspan-message-run-identity">
                  {props.authorHref ? (
                    <a className="interspan-message-run-author" href={props.authorHref}>{props.author}</a>
                  ) : <span className="interspan-message-run-author">{props.author}</span>}
                  {props.tagIcon || props.tag ? (
                    <span className="interspan-message-run-label" title={props.tagTitle ?? props.tag}>
                      {props.tagIcon ? <span aria-hidden="true" className="interspan-message-run-mark">{props.tagIcon}</span> : null}
                      {props.tag ? <span className="interspan-message-run-tag">{props.tag}</span> : null}
                    </span>
                  ) : null}
                </span>
                {props.source ? <span className="interspan-message-run-source" title={props.source}>{props.source}</span> : null}
              </> : null}
              {props.meta ? <span className="interspan-message-run-meta">{props.meta}</span> : null}
            </span>
            {props.actions ? <span className="interspan-message-run-actions">{props.actions}</span> : null}
          </header>
        ) : null}
        <div className="interspan-message-run-items">{props.children}</div>
      </div>
    </article>
  );
}

export type MessageRunItemProps = {
  /** Persistent thread entry, separate from hover actions. */
  thread?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  plain?: boolean;
  children: ReactNode;
};

/** A message body inside a run. Optional time and actions belong to this message rather than the whole speaker group. */
export function MessageRunItem(props: MessageRunItemProps) {
  return (
    <div className="interspan-message-run-item">
      <div className="interspan-message-run-body" data-plain={props.plain ? "true" : undefined}>{props.children}</div>
      {props.meta || props.thread || props.actions ? <div className="interspan-message-run-foot">
        {props.thread ? <span className="interspan-message-run-thread">{props.thread}</span> : null}
        {props.meta ? <span className="interspan-message-run-meta">{props.meta}</span> : null}
        {props.actions ? <span className="interspan-message-run-actions">{props.actions}</span> : null}
      </div> : null}
    </div>
  );
}
