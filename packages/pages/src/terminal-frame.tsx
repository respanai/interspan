import type { PointerEvent, ReactNode } from "react";
import { say } from "./words";

/** A square hairline frame for an embedded terminal canvas, with an optional drag grip, key bar and status line. */
export function TerminalFrame(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label?: string;
  /** Adds a grip on its edge. */
  resizable?: boolean;
  /** What the grip does, read out. */
  resizeLabel?: string;
  /** Runs when the grip is taken. The page sets the height. */
  onResizeStart?: (e: PointerEvent<HTMLDivElement>) => void;
  /** A row of keys under it, for a phone. */
  keys?: ReactNode;
  /** A line at its foot. */
  status?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="interspan-terminal" aria-label={props.label ?? say("Terminal")}>
      <div className="interspan-terminal-canvas">{props.children}</div>
      {props.resizable && (
        <div
          className="interspan-terminal-grip"
          role="separator"
          aria-orientation="horizontal"
          aria-label={props.resizeLabel ?? say("Terminal height. Drag to change.")}
          onPointerDown={props.onResizeStart}
        />
      )}
      {props.keys && <div className="interspan-terminal-keys">{props.keys}</div>}
      {props.status && <div className="interspan-terminal-status">{props.status}</div>}
    </section>
  );
}
