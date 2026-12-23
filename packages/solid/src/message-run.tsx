import { Show, type JSX } from "solid-js";
import { safeHref } from "./link-opening";
import { Avatar } from "./avatar";
import type { MessageRole } from "./message";

export type MessageRunProps = {
  role: MessageRole;
  /** Display label, such as You or Claude Code. */
  author: string;
  /** Replace the visible author with a mark. The author remains its accessible name and hover title. */
  authorIcon?: JSX.Element;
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
  const speaker = () => props.authorIcon ? (
    <span class="interspan-message-run-mark" role="img" aria-label={props.author} title={props.author}>
      {props.authorIcon}
    </span>
  ) : props.author;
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
                    <a class="interspan-message-run-author" href={safeHref(props.authorHref)}>{speaker()}</a>
                  ) : <span class="interspan-message-run-author">{speaker()}</span>}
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
  /** Reveal a raised toolbar beside this message’s footer on hover or keyboard focus. Touch keeps them in flow. */
  floatingActions?: boolean;
  plain?: boolean;
  children: JSX.Element;
};

/** A message body inside a run. Optional time and actions belong to this message rather than the whole speaker group. */
export function MessageRunItem(props: MessageRunItemProps) {
  const inlineActions = () => !props.floatingActions && props.actions;
  return (
    <div class="interspan-message-run-item" data-floating-actions={props.floatingActions && props.actions ? "" : undefined}>
      <div class="interspan-message-run-body" data-plain={props.plain ? "true" : undefined}>{props.children}</div>
      <Show when={props.meta || props.thread || inlineActions()}><div class="interspan-message-run-foot">
        <Show when={props.thread}><span class="interspan-message-run-thread">{props.thread}</span></Show>
        <Show when={props.meta}><span class="interspan-message-run-meta">{props.meta}</span></Show>
        <Show when={inlineActions()}><span class="interspan-message-run-actions">{props.actions}</span></Show>
      </div></Show>
      <Show when={props.floatingActions && props.actions}><span class="interspan-message-run-actions" role="group" aria-label="Message actions">{props.actions}</span></Show>
    </div>
  );
}

export type MessageQuoteProps = {
  author: string;
  excerpt: string;
  onOpen: () => void;
  /** Pass a separate dismiss button when composing a reply. */
  cancel?: JSX.Element;
};

/** Keep the target and its excerpt together in the composer and the sent message. */
export function MessageQuote(props: MessageQuoteProps) {
  return (
    <div class="interspan-message-quote" data-draft={props.cancel ? "" : undefined}>
      <button type="button" class="interspan-message-quote-open" onClick={props.onOpen} title={props.excerpt}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 3 2 7l4 4M2 7h7a5 5 0 0 1 5 5v1" />
        </svg>
        <span class="interspan-message-quote-author">{props.cancel ? "Replying to " : ""}<strong>{props.author}</strong></span>
        <span class="interspan-message-quote-excerpt">{props.excerpt}</span>
      </button>
      {props.cancel}
    </div>
  );
}

export type MessageReactionProps = {
  emoji: string;
  /** An image or SVG in place of the emoji for a custom reaction. */
  icon?: JSX.Element;
  /** Spoken name of the emoji. */
  name: string;
  /** Display names of everyone who reacted, including the current person. */
  users: readonly string[];
  /** Whether the current person reacted. */
  pressed: boolean;
  disabled?: boolean;
  onChange: (pressed: boolean) => void;
};

/** Toggle your own reaction. The count includes everyone who reacted. */
export function MessageReaction(props: MessageReactionProps) {
  const who = () => props.users.join(", ");
  return (
    <button
      type="button"
      class="interspan-message-reaction"
      aria-label={`${props.name} · ${props.users.length} · ${who()}`}
      aria-pressed={props.pressed}
      title={props.disabled ? who() : `${who()} · ${props.pressed ? "Remove your reaction" : "Add your reaction"}`}
      disabled={props.disabled}
      onClick={() => props.onChange(!props.pressed)}
    >
      <span class="interspan-message-reaction-face" aria-hidden="true">
        <span>{props.icon ?? props.emoji}</span>
        {props.users.length}
        {props.pressed && (
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 6 2.5 2.5 5-5" />
          </svg>
        )}
      </span>
    </button>
  );
}
