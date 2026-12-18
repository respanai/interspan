import type { ReactNode, Ref } from "react";

/** A sandboxed preview surface for an agent artifact (HTML page, report, prototype). */
export function ArtifactFrame({ iframeRef, ...props }: {
  title: string;
  /** Inline documents are static. Even a caller-supplied sandbox cannot enable scripts. */
  iframeRef?: Ref<HTMLIFrameElement>;
  children?: ReactNode;
} & ({ src?: string; srcDoc?: never; sandbox?: string } | { srcDoc: string; src?: never; sandbox?: never })) {
  if (!props.src && props.srcDoc === undefined) {
    return <div className="interspan-artifact-empty">{props.children ?? null}</div>;
  }
  return (
    <iframe
      ref={iframeRef}
      className="interspan-artifact"
      title={props.title}
      src={props.src}
      srcDoc={props.srcDoc}
      sandbox={props.srcDoc !== undefined ? "" : props.sandbox ?? "allow-scripts"}
      referrerPolicy="no-referrer"
    />
  );
}
