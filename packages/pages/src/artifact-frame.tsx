import type { ReactNode, Ref } from "react";

/** A sandboxed preview surface for an agent artifact (HTML page, report, prototype). */
export function ArtifactFrame({ iframeRef, ...props }: {
  title: string;
  src?: string;
  sandbox?: string;
  iframeRef?: Ref<HTMLIFrameElement>;
  children?: ReactNode;
}) {
  if (!props.src) {
    return <div className="interspan-artifact-empty">{props.children ?? null}</div>;
  }
  return (
    <iframe
      ref={iframeRef}
      className="interspan-artifact"
      title={props.title}
      src={props.src}
      sandbox={props.sandbox ?? "allow-scripts"}
      referrerPolicy="no-referrer"
    />
  );
}
