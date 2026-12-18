import { For, Show, type JSX } from "solid-js";
import { Badge, type BadgeTone } from "./badge";

export type CommentReply = {
  id: string;
  author: string;
  meta?: JSX.Element;
  body: JSX.Element;
};

/** A review comment anchored to an artifact or diff, with optional quote, status badge, replies and actions. */
export function Comment(props: {
  author: string;
  meta?: JSX.Element;
  badge?: { tone: BadgeTone; label: string };
  quote?: string;
  replies?: CommentReply[];
  actions?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <article class="interspan-comment" aria-label={`Comment by ${props.author}`}>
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
          <For each={props.replies}>
            {(r) => (
              <div class="interspan-comment-reply">
                <div class="interspan-comment-head">
                  <span class="interspan-comment-author">{r.author}</span>
                  <Show when={r.meta}>
                    <span class="interspan-comment-meta">{r.meta}</span>
                  </Show>
                </div>
                <div class="interspan-comment-body">{r.body}</div>
              </div>
            )}
          </For>
        </div>
      </Show>
      <Show when={props.actions}>
        <div class="interspan-comment-actions">{props.actions}</div>
      </Show>
    </article>
  );
}
