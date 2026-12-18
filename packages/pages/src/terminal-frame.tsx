import type { PointerEvent, ReactNode } from "react";

/** A square hairline frame for an embedded terminal canvas, with an optional drag grip, key bar and status line. */
export function TerminalFrame(props: {
  label?: string;
  resizable?: boolean;
  resizeLabel?: string;
  onResizeStart?: (e: PointerEvent<HTMLDivElement>) => void;
  keys?: ReactNode;
  status?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="interspan-terminal" aria-label={props.label ?? "Terminal"}>
      <div className="interspan-terminal-canvas">{props.children}</div>
      {props.resizable && (
        <div
          className="interspan-terminal-grip"
          role="separator"
          aria-orientation="horizontal"
          aria-label={props.resizeLabel ?? "Terminal height. Drag to change."}
          onPointerDown={props.onResizeStart}
        />
      )}
      {props.keys && <div className="interspan-terminal-keys">{props.keys}</div>}
      {props.status && <div className="interspan-terminal-status">{props.status}</div>}
    </section>
  );
}
