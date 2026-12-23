import type { ReactNode } from "react";

export type ToolStepStatus = "running" | "done" | "error" | "pending" | "neutral";

export type ToolStep = {
  id: string;
  title: string;
  status?: ToolStepStatus;
  detail?: string;
  content?: ReactNode;
};

/** A chain of tool calls, thoughts or intermediate agent steps. Built on details so it opens without scripts. */
export function ToolChain(props: {
  /** What it holds, in order. */
  items: ToolStep[];
  /** Folds the whole chain under one line, such as "Worked for 12s". */
  summary?: string;
}) {
  return props.summary ? (
    <details className="interspan-toolchain-group">
      <summary className="interspan-toolchain-summary">{props.summary}</summary>
      <Steps items={props.items} />
    </details>
  ) : <Steps items={props.items} />;
}

function Steps(props: { items: ToolStep[] }) {
  return (
    <div className="interspan-toolchain">
      {props.items.map((item) =>
        item.content ? (
          <details key={item.id} className="interspan-toolchain-step" data-status={item.status ?? "pending"}>
            <summary className="interspan-toolchain-head">
              <span className="interspan-toolchain-dot" aria-hidden="true" />
              <span className="interspan-toolchain-title">{item.title}</span>
              {item.detail && <span className="interspan-toolchain-detail">{item.detail}</span>}
            </summary>
            <div className="interspan-toolchain-body">{item.content}</div>
          </details>
        ) : (
          <div key={item.id} className="interspan-toolchain-line" data-status={item.status ?? "pending"}>
            <span className="interspan-toolchain-dot" aria-hidden="true" />
            <span className="interspan-toolchain-title">{item.title}</span>
            {item.detail && <span className="interspan-toolchain-detail">{item.detail}</span>}
          </div>
        ),
      )}
    </div>
  );
}
