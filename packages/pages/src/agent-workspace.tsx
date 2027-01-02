"use client";
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AppFrame } from "./app-frame";
import { Button } from "./button";
import { CommentsRoom } from "./message-comments";
import { say } from "./words";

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
  children: ReactNode;
};

const LATEST = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" />
  </svg>
);
const ABOVE = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 14V3M3.5 7.5 8 3l4.5 4.5" />
  </svg>
);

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
  // The work can reach its end just after Tab lands on the mark: it stays until the keyboard moves on.
  const [isOnLatest, setOnLatest] = useState(false);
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
        {props.unseen ? (
          <div className="interspan-agent-workspace-unseen">
            <Button size="small" variant="primary" leftIcon={props.unseen.where === "above" ? ABOVE : LATEST} onClick={props.unseen.onOpen}>{props.unseen.label}</Button>
          </div>
        ) : null}
        <CommentsRoom on={props.comments ?? false}>{(column) => <div className="interspan-agent-workspace-content">{props.children}{column}</div>}</CommentsRoom>
        {props.onLatest || isOnLatest ? (
          <div className="interspan-agent-workspace-latest">
            <Button
              variant="secondary"
              label={say("Jump to latest")}
              icon={LATEST}
              onFocus={() => setOnLatest(true)}
              onBlur={() => setOnLatest(false)}
              onClick={(event) => {
                props.onLatest?.();
                setOnLatest(false);
                // The keyboard goes on to the prompt. After a touch that would open the phone's own.
                if (event.detail > 0) return;
                const find = (selector: string) => workspace.current?.querySelector<HTMLElement>(selector);
                (find(".interspan-agent-workspace-prompt textarea:enabled") ?? find("[data-interspan-canvas]"))?.focus({ preventScroll: true });
              }}
            />
          </div>
        ) : null}
      </AppFrame>
    </div>
  );
}
