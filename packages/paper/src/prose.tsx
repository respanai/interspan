import type { ReactNode } from "react";

/** bullet for things in no order, number for steps. */
export function List(props: { variant: "bullet" | "number"; items: ReactNode[] }) {
  const Tag = props.variant === "number" ? "ol" : "ul";
  return (
    <Tag className="paper-list" data-variant={props.variant}>
      {props.items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Tag>
  );
}

/** Someone's words at lead size, who said them under. */
export function Quote(props: { by: string; children: ReactNode }) {
  return (
    <figure className="paper-quote">
      <blockquote>{props.children}</blockquote>
      <figcaption>{props.by}</figcaption>
    </figure>
  );
}

export type CalloutTone = "note" | "warning" | "error" | "success";
const CALLOUT_KIND: Record<CalloutTone, string> = { note: "Note", warning: "Warning", error: "Error", success: "Good to know" };

/** A note beside the text. One word says what kind it is, in the color of its meaning. */
export function Callout(props: { tone: CalloutTone; children: ReactNode }) {
  return (
    <aside className="paper-callout" data-tone={props.tone}>
      <div className="paper-callout-kind">{CALLOUT_KIND[props.tone]}</div>
      {props.children}
    </aside>
  );
}

export type FigureRatio = "16:9" | "3:2" | "1:1";

/** A picture at a set shape, with words for people who cannot see it and an optional caption. */
export function Figure(props: { src: string; alt: string; ratio: FigureRatio; caption?: string }) {
  return (
    <figure className="paper-figure" data-ratio={props.ratio}>
      <img src={props.src} alt={props.alt} loading="lazy" decoding="async" />
      {props.caption ? <figcaption>{props.caption}</figcaption> : null}
    </figure>
  );
}
