import { Show, type JSX } from "solid-js";
import { Keyed } from "./keyed";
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
  meta?: JSX.Element;
  body: JSX.Element;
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
  meta?: JSX.Element;
  /** A state after the name. */
  badge?: { tone: BadgeTone; label: string; /** How it stands, drawn before the words. */ mark?: StatusIconName };
  /** The words it is about. */
  quote?: string;
  /** The answers under it. */
  replies?: CommentReply[];
  /** Its buttons. */
  actions?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <article class="interspan-comment" aria-label={say("Comment by {author}", { author: props.author })}>
      <header class="interspan-comment-head">
        <Show when={props.avatar}>{(avatar) => <Avatar name={props.author} src={avatar().src} />}</Show>
        <span class="interspan-comment-author">{props.author}</span>
        <AfterName tag={props.tag} />
        <Show when={props.meta}>
          <span class="interspan-comment-meta">{props.meta}</span>
        </Show>
        <Show when={props.badge}>
          {(b) => <Badge tone={b().tone} mark={b().mark}>{b().label}</Badge>}
        </Show>
      </header>
      <Show when={props.quote}>
        <p class="interspan-comment-quote">“{props.quote}”</p>
      </Show>
      <div class="interspan-comment-body">{props.children}</div>
      <Show when={props.replies && props.replies.length > 0}>
        <div class="interspan-comment-replies">
          <Keyed each={props.replies} by={(r) => `r{r.author} r{r.meta ?? ""}`}>
            {(r) => (
              <div class="interspan-comment-reply">
                <div class="interspan-comment-head">
                  <Show when={r().avatar}>{(avatar) => <Avatar name={r().author} src={avatar().src} />}</Show>
                  <span class="interspan-comment-author">{r().author}</span>
                  <AfterName tag={r().tag} />
                  <Show when={r().meta}>
                    <span class="interspan-comment-meta">{r().meta}</span>
                  </Show>
                </div>
                <div class="interspan-comment-body">{r().body}</div>
              </div>
            )}
          </Keyed>
        </div>
      </Show>
      <Show when={props.actions}>
        <div class="interspan-comment-actions">{props.actions}</div>
      </Show>
    </article>
  );
}
