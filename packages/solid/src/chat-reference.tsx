import { Show } from "solid-js";
import { BeforeTitle, type Issue } from "./issue-key";
import { Anchor } from "./link";
import { isAgent } from "./provider-art";
import { ProviderLogo, type ProviderName } from "./provider-logo";

export type ChatReferenceProps = {
  href: string;
  title: string;
  /** The issue it is about, before the title: how urgent it is and its key. */
  issue?: Issue;
  /** What it is, in a word: Artifact, Thread, File. */
  kind?: string;
  /** A second line, for what the words leave open. */
  detail?: string;
  /** Whose it is, by its logo in place of the link mark: the agent of a thread. */
  logo?: ProviderName;
};

/** A linked artifact, thread or file within a conversation. One quiet row, with no surrounding card or rule. */
export function ChatReference(props: ChatReferenceProps) {
  return <Anchor href={props.href} class="interspan-chat-reference">
    <span class="interspan-chat-reference-title">
      <Show when={props.logo} fallback={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5.5 10.5 5-5M6 5l1.5-1.5a3 3 0 0 1 4.25 4.25L10 9.5M6 6.5 4.25 8.25a3 3 0 0 0 4.25 4.25L10 11" /></svg>}>
        {logo => <ProviderLogo name={logo()} colored={isAgent(logo())} decorative />}
      </Show>
      <Show when={props.issue} fallback={props.title}><span><BeforeTitle issue={props.issue} />{props.title}</span></Show>
    </span>
    <Show when={props.kind}><span class="interspan-chat-reference-detail">{props.kind}</span></Show>
    <Show when={props.detail}><span class="interspan-chat-reference-detail">{props.detail}</span></Show>
  </Anchor>;
}
