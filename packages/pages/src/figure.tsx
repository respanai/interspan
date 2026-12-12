export type FigureRatio = "16:9" | "3:2" | "1:1";

/** A picture at a set shape, with words for people who cannot see it and an optional caption. */
export function Figure(props: { src: string; alt: string; ratio: FigureRatio; caption?: string }) {
  return (
    <figure className="interspan-figure" data-ratio={props.ratio}>
      <img src={props.src} alt={props.alt} loading="lazy" decoding="async" />
      {props.caption ? <figcaption>{props.caption}</figcaption> : null}
    </figure>
  );
}
