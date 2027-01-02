import { For, Show, type JSX } from "solid-js";
import { Anchor } from "./link";
import { Avatar, type AvatarKind } from "./avatar";
import { AfterName, Badge, type BadgeTone, type NameTag } from "./badge";
import type { AvatarDecoration } from "./decoration-art";
import type { MessageRole } from "./message";
import { MessageComments, type MessageCommentsPlace } from "./message-comments";
import { flag } from "./flag";
import type { StatusIconName } from "./status-icons";
import { MessageWatch } from "./message-watch";
import { PartPressCard } from "./press-card";
import { say } from "./words";

export type MessageRunProps = {
  /** Who speaks: a person, the agent or the system. */
  role: MessageRole;
  /** Display label, such as You or Claude Code. */
  author: string;
  /** Replace the visible author with a mark. The author remains its accessible name and hover title. */
  authorIcon?: JSX.Element;
  /** Where the name leads. */
  authorHref?: string;
  /** After the name: what is as much theirs, such as an Award or a Badge. Part of the link the name is. */
  authorMarks?: JSX.Element;
  /** More on who speaks, such as a ProfileCard. It opens on a press on the picture, the name or the marks, in place of `authorHref`, which then opens in a new tab only. */
  authorPreview?: JSX.Element;
  /** Stable person or agent name for the avatar, independent of the display label. */
  identity?: string;
  /** The picture beside the name. */
  avatarSrc?: string;
  /** Something earned, hung over the picture's edge. */
  avatarDecoration?: AvatarDecoration;
  /** Omit the avatar and its column while retaining the linked author and tag. */
  hideAvatar?: boolean;
  /** Omit the avatar, author and tag. The run keeps its accessible speaker name. */
  hideSender?: boolean;
  /** A word after the name: a model, a role. */
  tag?: string;
  /** Full tag value when its visible label is shortened. */
  tagTitle?: string;
  /** Decorative mark grouped with the tag, such as a model provider. */
  tagIcon?: JSX.Element;
  /** Source label, such as the workspace and account that ran this turn. */
  source?: string;
  /** Quiet words after the name: a time, a cost. */
  meta?: JSX.Element;
  /** Its buttons. */
  actions?: JSX.Element;
  /** Steps back, as a message that was replaced. */
  dimmed?: boolean;
  /** It names the reader: a blue wash with a rule at its start, from edge to edge of the column. Give a message that does a run of its own. */
  mentioned?: boolean;
  /** plain is an open conversation; bubble is the same message mirrored to the end, its body on a quiet wash. */
  variant?: "plain" | "bubble";
  /** What it answers, a MessageQuote. It stands over the name on one line, joined to the picture. A message with a quote starts a run of its own. */
  quote?: JSX.Element;
  children: JSX.Element;
};

/** Consecutive messages from one speaker, with one identity and no rules between messages. */
export function MessageRun(props: MessageRunProps) {
  const speaker = () => props.authorIcon ? (
    <span class="interspan-message-run-mark" role="img" aria-label={props.author} title={props.authorPreview ? undefined : props.author}>
      {props.authorIcon}
    </span>
  ) : props.author;
  const who = () => props.authorMarks ? <><span class="interspan-message-run-name">{speaker()}</span><span class="interspan-avatar-marks">{props.authorMarks}</span></> : speaker();
  const kind = () => props.role === "user" ? "person" : props.role === "assistant" ? "agent" : "system";
  return (
    <article
      class="interspan-message-run"
      data-role={props.role}
      data-variant={props.variant ?? "plain"}
      data-dimmed={props.dimmed ? "true" : undefined}
      data-mentioned={flag(props.mentioned)}
      data-hide-avatar={props.hideAvatar || props.hideSender ? "" : undefined}
      aria-label={props.hideSender ? props.author : undefined}
    >
      {props.quote}
      {!props.hideSender && !props.hideAvatar ? (
        <span class="interspan-message-run-avatar"><Avatar src={props.avatarSrc} decoration={props.avatarDecoration} name={props.identity ?? props.author} kind={kind()} size="small" /></span>
      ) : null}
      <div class="interspan-message-run-main">
        {!props.hideSender || props.meta || props.actions ? (
          <header class="interspan-message-run-head">
            <span class="interspan-message-run-who">
              {!props.hideSender ? <>
                <span class="interspan-message-run-identity">
                  {props.authorHref ? (
                    <Anchor class="interspan-message-run-author" href={props.authorHref}>{who()}</Anchor>
                  ) : <span class="interspan-message-run-author">{who()}</span>}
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
      <Show when={!props.hideSender && props.authorPreview}><PartPressCard label={props.author} over=".interspan-message-run-avatar, .interspan-message-run-author" focus=".interspan-message-run-author">{props.authorPreview}</PartPressCard></Show>
    </article>
  );
}

export type MessageRunItemProps = {
  /** The thread that hangs from it, a MessageThread. It stays in view, apart from the hover actions. */
  thread?: JSX.Element;
  /** MessageReactions people left. They stand on the footer's line, so a reaction moves nothing under the message. */
  reactions?: JSX.Element;
  /** Quiet words after the name: a time, a cost. */
  meta?: JSX.Element;
  /** Its buttons. */
  actions?: JSX.Element;
  /** Under a pointer the message's whole line fills, and its buttons show on that line, past the end of the column: the same place for every
   * message, over no words. Keyboard focus shows them too. Touch keeps them in flow. */
  floatingActions?: boolean;
  /** The words are plain text, so their line breaks are kept. */
  plain?: boolean;
  /** Its pictures and videos, a MessageMedia. They stand over the words, outside the bubble. */
  media?: JSX.Element;
  /** What people say about it, apart from the conversation. In a workspace with `comments` it stands beside the message, and under it
   * where there is no room. The function hears which, so a long talk can fold under a message. */
  comments?: (place: MessageCommentsPlace) => JSX.Element;
  children?: JSX.Element;
};

/** A message body inside a run. Optional time and actions belong to this message rather than the whole speaker group. */
export function MessageRunItem(props: MessageRunItemProps) {
  const inlineActions = () => !props.floatingActions && props.actions;
  return (
    <div class="interspan-message-run-item" data-floating-actions={props.floatingActions && props.actions ? "" : undefined}>
      <div class="interspan-message-run-body" data-plain={props.plain ? "true" : undefined} data-media={flag(!!props.media)}>
        <Show when={props.media} fallback={props.children}>{props.media}<div class="interspan-message-run-words">{props.children}</div></Show>
      </div>
      <Show when={props.meta || props.thread || props.reactions || inlineActions()}><div class="interspan-message-run-foot">
        <Show when={props.thread}><span class="interspan-message-run-thread">{props.thread}</span></Show>
        <Show when={props.reactions}><span class="interspan-message-run-reactions">{props.reactions}</span></Show>
        <Show when={props.meta}><span class="interspan-message-run-meta">{props.meta}</span></Show>
        <Show when={inlineActions()}><span class="interspan-message-run-actions">{props.actions}</span></Show>
      </div></Show>
      <Show when={props.floatingActions && props.actions}><span class="interspan-message-run-actions" role="group" aria-label={say("Message actions")}>{props.actions}</span><MessageWatch /></Show>
      <Show when={props.comments}>{(comments) => <MessageComments>{comments()}</MessageComments>}</Show>
    </div>
  );
}

/** A word on the thread, and its color by meaning. */
export type MessageThreadStatus = { label: string; tone: BadgeTone; /** How it stands, drawn before the words. */ mark?: StatusIconName };

export type MessageThreadReply = {
  /** Who wrote it. */
  author: string;
  /** Their picture. Initials stand in for it. */
  avatarSrc?: string;
  /** Right after the name: what to know of them, as OOO. */
  tag?: NameTag;
  /** Its first words, cut to one line. */
  excerpt: string;
  /** How long ago: 2h ago. */
  meta?: JSX.Element;
};

export type MessageThreadProps = {
  /** How many replies it has. */
  count: number;
  /** What they are called. Comments are what people say about a message, where the conversation itself is with an agent. */
  of?: "replies" | "comments";
  /** The newest reply. Leave it out where nobody needs it, as on a resolved thread: a line then stands in for the card. */
  last?: MessageThreadReply;
  /** What to know before opening it, such as Resolved or Unread. */
  status?: MessageThreadStatus | MessageThreadStatus[];
  /** Nothing in it waits for anyone, as in a resolved thread: it steps back behind the ones that go on. */
  quiet?: boolean;
  /** Runs on a press, so the page can open the thread. */
  onOpen: () => void;
};

/** The thread that hangs from a message: how many replies, and the newest one. A line joins it to the picture of who began it.
 * It goes in a MessageRunItem's `thread`. */
export function MessageThread(props: MessageThreadProps) {
  const states = () => (props.status ? [props.status].flat() : []);
  return (
    <button type="button" class="interspan-message-thread" data-quiet={flag(props.quiet)} onClick={() => props.onOpen()}>
      <span class="interspan-message-thread-head">
        <strong>{props.of === "comments" ? props.count === 1 ? say("1 comment") : say("{count} comments", { count: props.count }) : props.count === 1 ? say("1 reply") : say("{count} replies", { count: props.count })}</strong>
        <For each={states()}>{(state) => <Badge tone={state.tone} mark={state.mark}>{state.label}</Badge>}</For>
      </span>
      <Show when={props.last}>
        {(last) => (
          <span class="interspan-message-thread-last">
            <Avatar name={last().author} src={last().avatarSrc} />
            <span class="interspan-message-thread-author">{last().author}</span>
            <AfterName tag={last().tag} />
            <span class="interspan-message-thread-excerpt" title={last().excerpt}>{last().excerpt}</span>
            <Show when={last().meta}><span class="interspan-message-run-meta">{last().meta}</span></Show>
          </span>
        )}
      </Show>
    </button>
  );
}

/** When the messages under it were sent, in the middle of the conversation: a day, or a day and a time. */
export function MessageStamp(props: { children: JSX.Element }) {
  return <div class="interspan-message-stamp">{props.children}</div>;
}

export type MessageQuoteProps = {
  /** Who wrote it. */
  author: string;
  /** Right after the name: what to know of them, as OOO. */
  tag?: NameTag;
  /** Their picture. Initials stand in for it. */
  avatarSrc?: string;
  /** A person, an agent or the system. */
  kind?: AvatarKind;
  /** The first words of the message. */
  excerpt: string;
  /** Runs on a press, so the page can go to the message. */
  onOpen: () => void;
  /** Pass a separate dismiss button when composing a reply. */
  cancel?: JSX.Element;
};

/** What a message answers, on one line: who, and their first words. It goes in a MessageRun's `quote`, and with `cancel` in a PromptBox's. */
export function MessageQuote(props: MessageQuoteProps) {
  return (
    <div class="interspan-message-quote" data-draft={props.cancel ? "" : undefined}>
      <button type="button" class="interspan-message-quote-open" onClick={props.onOpen} title={props.excerpt}>
        <Show when={props.cancel}><span>{say("Replying to")}</span></Show>
        <Avatar name={props.author} src={props.avatarSrc} kind={props.kind} />
        <strong class="interspan-message-quote-author">{props.author}</strong>
        <AfterName tag={props.tag} />
        <span class="interspan-message-quote-excerpt">{props.excerpt}</span>
      </button>
      {props.cancel}
    </div>
  );
}

export type MessageReactionProps = {
  /** The emoji itself. */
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
  /** Runs with whether you reacted. */
  onChange: (pressed: boolean) => void;
};

/** Toggle your own reaction. The count includes everyone who reacted. */
export function MessageReaction(props: MessageReactionProps) {
  const who = () => props.users.join(", ");
  return (
    <button
      type="button"
      class="interspan-message-reaction"
      aria-label={`${props.name}, ${props.users.length}, ${who()}`}
      aria-pressed={props.pressed}
      title={props.disabled ? who() : `${who()}. ${props.pressed ? say("Remove your reaction") : say("Add your reaction")}`}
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
