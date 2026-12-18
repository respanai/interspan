import { Show, type JSX } from "solid-js";
import { Avatar } from "./avatar";

export type MessageRole = "user" | "assistant" | "system";

/** One turn in an agent conversation: a person, the agent, or the system. Actions stay quiet until hover or focus. */
export function Message(props: {
  role: MessageRole;
  author: string;
  tag?: string;
  meta?: string;
  actions?: JSX.Element;
  dimmed?: boolean;
  plain?: boolean;
  children: JSX.Element;
}) {
  const kind = () => (props.role === "user" ? "person" : props.role === "assistant" ? "agent" : "system");
  return (
    <article
      class="interspan-message"
      data-role={props.role}
      data-dimmed={props.dimmed ? "true" : undefined}
    >
      <header class="interspan-message-head">
        <span class="interspan-message-who">
          <Avatar name={props.author} kind={kind()} size="small" />
          <span class="interspan-message-author">{props.author}</span>
          <Show when={props.tag}>
            <span class="interspan-message-tag">{props.tag}</span>
          </Show>
          <Show when={props.meta}>
            <span class="interspan-message-meta">{props.meta}</span>
          </Show>
        </span>
        <Show when={props.actions}>
          <span class="interspan-message-actions">{props.actions}</span>
        </Show>
      </header>
      <div class="interspan-message-body" data-plain={props.plain ? "true" : undefined}>
        {props.children}
      </div>
    </article>
  );
}
