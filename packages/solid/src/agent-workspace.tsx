import { children, createEffect, createSignal, Show, untrack, type JSX } from "solid-js";
import { AppFrame } from "./app-frame";
import { Button } from "./button";
import { CommentsRoom } from "./message-comments";
import { say } from "./words";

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
  /** Brings the reader back to the newest work. Give it only while they have scrolled away: a mark stands over the end of
   * the work until they return, and nothing moves for it. */
  onLatest?: () => void;
  /** What waits out of sight, such as an unread thread further up: words with an arrow to where it is, over the top of the
   * work. Give it only while that is off screen. It covers the work and moves nothing. */
  unseen?: { label: string; where: "above" | "below"; onOpen: () => void };
  /** What people say about its messages stands in a column beside them, each MessageRunItem's `comments` at the height of its
   * message. Give it while there are any. The reading column moves aside only as far as it must, and where there is no room for
   * both, comments stand under their message. */
  comments?: boolean;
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
  // The work can reach its end just after Tab lands on the mark: it stays until the keyboard moves on.
  const [isOnLatest, setOnLatest] = createSignal(false);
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
        <Show when={props.unseen}>
          {(unseen) => (
            <div class="interspan-agent-workspace-unseen">
              <Button size="small" variant="primary" onClick={() => unseen().onOpen()}
                leftIcon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d={unseen().where === "above" ? "M8 14V3M3.5 7.5 8 3l4.5 4.5" : "M8 2v11M3.5 8.5 8 13l4.5-4.5"} /></svg>}>
                {unseen().label}
              </Button>
            </div>
          )}
        </Show>
        <CommentsRoom on={props.comments ?? false}>{(column) => <div class="interspan-agent-workspace-content">{props.children}{column}</div>}</CommentsRoom>
        <Show when={props.onLatest || isOnLatest()}>
          <div class="interspan-agent-workspace-latest">
            <Button
              variant="secondary"
              label={say("Jump to latest")}
              icon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" /></svg>}
              onFocus={() => setOnLatest(true)}
              onBlur={() => setOnLatest(false)}
              onClick={(event) => {
                props.onLatest?.();
                setOnLatest(false);
                // The keyboard goes on to the prompt. After a touch that would open the phone's own.
                if (event.detail > 0) return;
                const find = (selector: string) => workspace.querySelector<HTMLElement>(selector);
                (find(".interspan-agent-workspace-prompt textarea:enabled") ?? find("[data-interspan-canvas]"))?.focus({ preventScroll: true });
              }}
            />
          </div>
        </Show>
      </AppFrame>
    </div>
  );
}
