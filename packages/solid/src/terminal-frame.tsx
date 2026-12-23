import { Show, type JSX } from "solid-js";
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
  onResizeStart?: JSX.EventHandlerUnion<HTMLDivElement, PointerEvent>;
  /** A row of keys under it, for a phone. */
  keys?: JSX.Element;
  /** A line at its foot. */
  status?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <section class="interspan-terminal" aria-label={props.label ?? say("Terminal")}>
      <div class="interspan-terminal-canvas">{props.children}</div>
      <Show when={props.resizable}>
        <div
          class="interspan-terminal-grip"
          role="separator"
          aria-orientation="horizontal"
          aria-label={props.resizeLabel ?? say("Terminal height. Drag to change.")}
          onPointerDown={props.onResizeStart}
        />
      </Show>
      <Show when={props.keys}>
        <div class="interspan-terminal-keys">{props.keys}</div>
      </Show>
      <Show when={props.status}>
        <div class="interspan-terminal-status">{props.status}</div>
      </Show>
    </section>
  );
}
