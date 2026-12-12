"use client";
import { useEffect, useRef } from "react";

export type FigureRatio = "16:9" | "3:2" | "1:1";

type Picture = { src: string; video?: never; poster?: never };
/** A short loop with no sound and no controls. The poster shows until it plays, and stays when motion is reduced. */
type Loop = { video: string; poster: string; src?: never };

/**
 * A picture or a short silent loop at a set shape, with words for people who cannot see it and an optional caption.
 * It loads when it nears the screen. `priority` loads it at once, for the first thing a page shows.
 */
export function Figure(props: (Picture | Loop) & { alt: string; ratio: FigureRatio; caption?: string; priority?: boolean }) {
  return (
    <figure className="interspan-figure" data-ratio={props.ratio}>
      {props.video !== undefined ? (
        <FigureLoop video={props.video} poster={props.poster} alt={props.alt} priority={props.priority} />
      ) : (
        <img
          src={props.src}
          alt={props.alt}
          loading={props.priority ? "eager" : "lazy"}
          fetchPriority={props.priority ? "high" : undefined}
          decoding="async"
        />
      )}
      {props.caption ? <figcaption>{props.caption}</figcaption> : null}
    </figure>
  );
}

/** Plays once mounted, unless the reader asked for less motion: then the poster stands still. */
function FigureLoop(props: { video: string; poster: string; alt: string; priority?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.play().catch(() => {});
  }, []);
  return (
    <video
      ref={ref}
      src={props.video}
      poster={props.poster}
      aria-label={props.alt}
      role="img"
      muted
      loop
      playsInline
      disablePictureInPicture
      preload={props.priority ? "auto" : "metadata"}
    />
  );
}
