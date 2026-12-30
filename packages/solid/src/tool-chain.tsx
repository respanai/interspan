import { say, type Word } from "./words";
import { Show, type JSX } from "solid-js";
import { Keyed, lasting } from "./keyed";

export type ToolStepStatus = "running" | "done" | "error" | "pending" | "neutral";

export type ToolStep = {
  id: string;
  title: string;
  status?: ToolStepStatus;
  detail?: string;
  /** What the step did. As a function, `() => <Code … />`, it is drawn once and kept when the list is given again. */
  content?: JSX.Element | (() => JSX.Element);
};

/** What the mark says, for a reader who does not see it. */
const STATUS_WORD: Partial<Record<ToolStepStatus, Word>> = { running: "Running", done: "Done", error: "Failed", pending: "Waiting" };

/** A chain of tool calls, thoughts or intermediate agent steps. Built on details so it opens without scripts. */
export function ToolChain(props: {
  /** What it holds, in order. */
  items: ToolStep[];
  /** Folds the whole chain under one line, such as "Worked for 12s". */
  summary?: string;
}) {
  return <Show when={props.summary} fallback={<Steps items={props.items} />}>
    <details class="interspan-toolchain-group">
      <summary class="interspan-toolchain-summary">{props.summary}</summary>
      <Steps items={props.items} />
    </details>
  </Show>;
}

function StatusWord(props: { status?: ToolStepStatus }) {
  return <Show when={props.status && STATUS_WORD[props.status]}>{(word) => <span class="interspan-visually-hidden">{say(word())}: </span>}</Show>;
}

function Steps(props: { items: ToolStep[] }) {
  return (
    <div class="interspan-toolchain">
      <Keyed each={props.items} by={(item) => item.id}>
        {(item) => (
          <Show
            when={item().content}
            fallback={
              <div class="interspan-toolchain-line" data-status={item().status ?? "pending"}>
                <span class="interspan-toolchain-dot" aria-hidden="true" />
                <span class="interspan-toolchain-title"><StatusWord status={item().status} />{item().title}</span>
                <Show when={item().detail}>
                  <span class="interspan-toolchain-detail">{item().detail}</span>
                </Show>
              </div>
            }
          >
            <details class="interspan-toolchain-step" data-status={item().status ?? "pending"}>
              <summary class="interspan-toolchain-head">
                <span class="interspan-toolchain-dot" aria-hidden="true" />
                <span class="interspan-toolchain-title"><StatusWord status={item().status} />{item().title}</span>
                <Show when={item().detail}>
                  <span class="interspan-toolchain-detail">{item().detail}</span>
                </Show>
              </summary>
              <div class="interspan-toolchain-body">{lasting(() => item().content)()}</div>
            </details>
          </Show>
        )}
      </Keyed>
    </div>
  );
}
