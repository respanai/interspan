import { Show, type JSX } from "solid-js";

/** A square hairline frame for an embedded terminal canvas, with an optional drag grip, key bar and status line. */
export function TerminalFrame(props: {
  label?: string;
  resizable?: boolean;
  resizeLabel?: string;
  onResizeStart?: JSX.EventHandlerUnion<HTMLDivElement, PointerEvent>;
  keys?: JSX.Element;
  status?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <section class="interspan-terminal" aria-label={props.label ?? "Terminal"}>
      <div class="interspan-terminal-canvas">{props.children}</div>
      <Show when={props.resizable}>
        <div
          class="interspan-terminal-grip"
          role="separator"
          aria-orientation="horizontal"
          aria-label={props.resizeLabel ?? "Terminal height. Drag to change."}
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
