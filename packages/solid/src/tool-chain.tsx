import { For, Show, type JSX } from "solid-js";

export type ToolStepStatus = "running" | "done" | "error" | "pending" | "neutral";

export type ToolStep = {
  id: string;
  title: string;
  status?: ToolStepStatus;
  detail?: string;
  content?: JSX.Element;
};

/** A chain of tool calls, thoughts or intermediate agent steps. Built on details so it opens without scripts. */
export function ToolChain(props: { items: ToolStep[]; summary?: string }) {
  return <Show when={props.summary} fallback={<Steps items={props.items} />}>
    <details class="interspan-toolchain-group">
      <summary class="interspan-toolchain-summary">{props.summary}</summary>
      <Steps items={props.items} />
    </details>
  </Show>;
}

function Steps(props: { items: ToolStep[] }) {
  return (
    <div class="interspan-toolchain">
      <For each={props.items}>
        {(item) => (
          <Show
            when={item.content}
            fallback={
              <div class="interspan-toolchain-line" data-status={item.status ?? "pending"}>
                <span class="interspan-toolchain-dot" aria-hidden="true" />
                <span class="interspan-toolchain-title">{item.title}</span>
                <Show when={item.detail}>
                  <span class="interspan-toolchain-detail">{item.detail}</span>
                </Show>
              </div>
            }
          >
            <details class="interspan-toolchain-step" data-status={item.status ?? "pending"}>
              <summary class="interspan-toolchain-head">
                <span class="interspan-toolchain-dot" aria-hidden="true" />
                <span class="interspan-toolchain-title">{item.title}</span>
                <Show when={item.detail}>
                  <span class="interspan-toolchain-detail">{item.detail}</span>
                </Show>
              </summary>
              <div class="interspan-toolchain-body">{item.content}</div>
            </details>
          </Show>
        )}
      </For>
    </div>
  );
}
