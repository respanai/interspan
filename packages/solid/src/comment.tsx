import { Show, type JSX } from "solid-js";
import { Keyed } from "./keyed";
import { Badge, type BadgeTone } from "./badge";
import { say } from "./words";

export type CommentReply = {
  id: string;
  author: string;
  meta?: JSX.Element;
  body: JSX.Element;
};

/** A review comment anchored to an artifact or diff, with optional quote, status badge, replies and actions. */
export function Comment(props: {
  /** Who wrote it. */
  author: string;
  /** Quiet words after the name: a time, a cost. */
  meta?: JSX.Element;
  /** A state after the name. */
  badge?: { tone: BadgeTone; label: string };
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
        <span class="interspan-comment-author">{props.author}</span>
        <Show when={props.meta}>
          <span class="interspan-comment-meta">{props.meta}</span>
        </Show>
        <Show when={props.badge}>
          {(b) => <Badge tone={b().tone}>{b().label}</Badge>}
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
                  <span class="interspan-comment-author">{r().author}</span>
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
