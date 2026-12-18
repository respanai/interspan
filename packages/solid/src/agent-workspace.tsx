import { Show, type JSX } from "solid-js";
import { AppFrame } from "./app-frame";

export type AgentWorkspaceFit = "content" | "screen";
export type AgentWorkspaceProps = {
  /** Title, view switch and actions above the work. */
  toolbar: JSX.Element;
  /** Accessible name for the scrolling work region. */
  label: string;
  /** A PromptBox or other composer held below the work, outside its scroll region. */
  prompt?: JSX.Element;
  /** One quiet line below the prompt: folder, model or connection details. */
  status?: JSX.Element;
  /** An Inspector using AppFrame's panel behavior. */
  inspector?: JSX.Element;
  /** The work viewport, for follow-output or restoring a reader's position. */
  canvasRef?: (el: HTMLDivElement) => void;
  /** content scrolls naturally; screen lets a terminal or preview fill the available work height. */
  fit?: AgentWorkspaceFit;
  children: JSX.Element;
};

/** An agent screen at every window width. Composes AppFrame with a fixed prompt and a viewport that fits the work. */
export function AgentWorkspace(props: AgentWorkspaceProps) {
  return (
    <div class="interspan-agent-workspace" data-fit={props.fit ?? "content"}>
      <AppFrame
        toolbar={props.toolbar}
        label={props.label}
        canvasRef={props.canvasRef}
        inspector={props.inspector}
        status={props.prompt || props.status ? (
          <div class="interspan-agent-workspace-foot">
            <Show when={props.prompt}><div class="interspan-agent-workspace-prompt">{props.prompt}</div></Show>
            <Show when={props.status}><div class="interspan-agent-workspace-status">{props.status}</div></Show>
          </div>
        ) : undefined}
      >
        <div class="interspan-agent-workspace-content">{props.children}</div>
      </AppFrame>
    </div>
  );
}
