import { Show, type JSX } from "solid-js";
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
  tagIcon?: JSX.Element;
  /** Source label, such as the workspace and account that ran this turn. */
  source?: string;
  meta?: JSX.Element;
  actions?: JSX.Element;
  dimmed?: boolean;
  /** plain is an open conversation; bubble gives a person's turn a quiet wash and aligns it to the end. */
  variant?: "plain" | "bubble";
  children: JSX.Element;
};

/** Consecutive messages from one speaker, with one identity and no rules between messages. */
export function MessageRun(props: MessageRunProps) {
  const kind = () => props.role === "user" ? "person" : props.role === "assistant" ? "agent" : "system";
  return (
    <article
      class="interspan-message-run"
      data-role={props.role}
      data-variant={props.variant ?? "plain"}
      data-dimmed={props.dimmed ? "true" : undefined}
      data-hide-avatar={props.hideAvatar || props.hideSender ? "" : undefined}
      aria-label={props.hideSender ? props.author : undefined}
    >
      {!props.hideSender && !props.hideAvatar ? (
        <span class="interspan-message-run-avatar"><Avatar src={props.avatarSrc} name={props.identity ?? props.author} kind={kind()} size="small" /></span>
      ) : null}
      <div class="interspan-message-run-main">
        {!props.hideSender || props.meta || props.actions ? (
          <header class="interspan-message-run-head">
            <span class="interspan-message-run-who">
              {!props.hideSender ? <>
                <span class="interspan-message-run-identity">
                  {props.authorHref ? (
                    <a class="interspan-message-run-author" href={props.authorHref}>{props.author}</a>
                  ) : <span class="interspan-message-run-author">{props.author}</span>}
                  {props.tagIcon || props.tag ? (
                    <span class="interspan-message-run-label" title={props.tagTitle ?? props.tag}>
                      {props.tagIcon ? <span aria-hidden="true" class="interspan-message-run-mark">{props.tagIcon}</span> : null}
                      {props.tag ? <span class="interspan-message-run-tag">{props.tag}</span> : null}
                    </span>
                  ) : null}
                </span>
                {props.source ? <span class="interspan-message-run-source" title={props.source}>{props.source}</span> : null}
              </> : null}
              <Show when={props.meta}><span class="interspan-message-run-meta">{props.meta}</span></Show>
            </span>
            <Show when={props.actions}><span class="interspan-message-run-actions">{props.actions}</span></Show>
          </header>
        ) : null}
        <div class="interspan-message-run-items">{props.children}</div>
      </div>
    </article>
  );
}

export type MessageRunItemProps = {
  /** Persistent thread entry, separate from hover actions. */
  thread?: JSX.Element;
  meta?: JSX.Element;
  actions?: JSX.Element;
  plain?: boolean;
  children: JSX.Element;
};

/** A message body inside a run. Optional time and actions belong to this message rather than the whole speaker group. */
export function MessageRunItem(props: MessageRunItemProps) {
  return (
    <div class="interspan-message-run-item">
      <div class="interspan-message-run-body" data-plain={props.plain ? "true" : undefined}>{props.children}</div>
      <Show when={props.meta || props.thread || props.actions}><div class="interspan-message-run-foot">
        <Show when={props.thread}><span class="interspan-message-run-thread">{props.thread}</span></Show>
        <Show when={props.meta}><span class="interspan-message-run-meta">{props.meta}</span></Show>
        <Show when={props.actions}><span class="interspan-message-run-actions">{props.actions}</span></Show>
      </div></Show>
    </div>
  );
}
