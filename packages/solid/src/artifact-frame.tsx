import { Show, type JSX } from "solid-js";

/** A sandboxed preview surface for an agent artifact (HTML page, report, prototype). */
export function ArtifactFrame(props: {
  title: string;
  src?: string;
  sandbox?: string;
  iframeRef?: (el: HTMLIFrameElement) => void;
  children?: JSX.Element;
}) {
  return (
    <Show
      when={props.src}
      fallback={<div class="interspan-artifact-empty">{props.children}</div>}
    >
      <iframe
        ref={props.iframeRef}
        class="interspan-artifact"
        title={props.title}
        src={props.src}
        sandbox={props.sandbox ?? "allow-scripts"}
        referrerPolicy="no-referrer"
      />
    </Show>
  );
}
