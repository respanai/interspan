import { Show, type JSX } from "solid-js";

/** A sandboxed preview surface for an agent artifact (HTML page, report, prototype). */
export function ArtifactFrame(props: {
  title: string;
  /** Inline documents are static. Even a caller-supplied sandbox cannot enable scripts. */
  iframeRef?: (el: HTMLIFrameElement) => void;
  children?: JSX.Element;
} & ({
  /** The address of what it shows. */
  src?: string;
  srcDoc?: never;
  /** What the page in it may do, as the browser's sandbox names it. */
  sandbox?: string;
} | {
  /** The page itself, as HTML. */
  srcDoc: string;
  src?: never;
  sandbox?: never;
})) {
  return (
    <Show
      when={props.src || props.srcDoc !== undefined}
      fallback={<div class="interspan-artifact-empty">{props.children}</div>}
    >
      <iframe
        ref={props.iframeRef}
        class="interspan-artifact"
        title={props.title}
        src={props.src}
        srcdoc={props.srcDoc}
        sandbox={props.srcDoc !== undefined ? "" : props.sandbox ?? "allow-scripts"}
        referrerPolicy="no-referrer"
      />
    </Show>
  );
}
