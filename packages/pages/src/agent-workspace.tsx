"use client";
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { AppFrame } from "./app-frame";

export type AgentWorkspaceFit = "content" | "screen";
export type AgentWorkspaceProps = {
  /** Title, view switch and actions above the work. */
  toolbar: ReactNode;
  /** Accessible name for the scrolling work region. */
  label: string;
  /** A PromptBox or other composer held below the work, outside its scroll region. */
  prompt?: ReactNode;
  /** One quiet line below the prompt: folder, model or connection details. */
  status?: ReactNode;
  /** An Inspector using AppFrame's panel behavior. */
  inspector?: ReactNode;
  /** The work viewport, for follow-output or restoring a reader's position. */
  canvasRef?: RefObject<HTMLDivElement | null>;
  /** content scrolls naturally; screen lets a terminal or preview fill the available work height. */
  fit?: AgentWorkspaceFit;
  children: ReactNode;
};

/**
 * An agent screen at every window width. Composes AppFrame without changing its wide-canvas defaults: the transcript
 * fits the viewport, its prompt holds still and its inspector uses the existing panel behavior. A containing
 * Page layout="screen" fills the window on phones as well as desktops. Own the transport and scroll-follow policy
 * in the app; canvasRef exposes the viewport without assuming how messages are stored or loaded.
 */
export function AgentWorkspace(props: AgentWorkspaceProps) {
  const workspace = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const isOpen = !!props.inspector;
  // Focus follows the inspector only when it opens in front of the reader. A page that loads with it open leaves focus alone.
  const wasOpen = useRef(isOpen);
  useLayoutEffect(() => {
    if (isOpen === wasOpen.current) return;
    wasOpen.current = isOpen;
    if (isOpen) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const panel = workspace.current?.querySelector<HTMLElement>(".interspan-app-frame-side");
      const target = panel?.querySelector<HTMLElement>("button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']");
      if (target) target.focus({ preventScroll: true });
      else if (panel) { panel.tabIndex = -1; panel.focus({ preventScroll: true }); }
    } else {
      if (opener.current?.isConnected) opener.current.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [isOpen]);
  return (
    <div ref={workspace} className="interspan-agent-workspace" data-fit={props.fit ?? "content"}>
      <AppFrame
        toolbar={props.toolbar}
        label={props.label}
        canvasRef={props.canvasRef}
        inspector={props.inspector}
        status={props.prompt || props.status ? (
          <div className="interspan-agent-workspace-foot">
            {props.prompt ? <div className="interspan-agent-workspace-prompt">{props.prompt}</div> : null}
            {props.status ? <div className="interspan-agent-workspace-status">{props.status}</div> : null}
          </div>
        ) : undefined}
      >
        <div className="interspan-agent-workspace-content">{props.children}</div>
      </AppFrame>
    </div>
  );
}
