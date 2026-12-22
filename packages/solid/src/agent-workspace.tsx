import { children, createEffect, Show, untrack, type JSX } from "solid-js";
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
  let workspace!: HTMLDivElement;
  let opener: HTMLElement | null = null;
  const inspector = children(() => props.inspector);
  // Focus follows the inspector only when it opens in front of the reader. A page that loads with it open leaves focus alone.
  let wasOpen = untrack(() => !!inspector());
  createEffect(() => {
    const isOpen = !!inspector();
    if (isOpen === wasOpen) return;
    wasOpen = isOpen;
    if (isOpen) {
      opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const panel = workspace?.querySelector<HTMLElement>(".interspan-app-frame-side");
      const target = panel?.querySelector<HTMLElement>("button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']");
      if (target) target.focus({ preventScroll: true });
      else if (panel) { panel.tabIndex = -1; panel.focus({ preventScroll: true }); }
    } else {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      opener = null;
    }
  });
  return (
    <div ref={workspace} class="interspan-agent-workspace" data-fit={props.fit ?? "content"}>
      <AppFrame
        toolbar={props.toolbar}
        label={props.label}
        canvasRef={props.canvasRef}
        inspector={inspector()}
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
