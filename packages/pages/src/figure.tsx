"use client";
import { useEffect, useRef, useState } from "react";
import { say } from "./words";

export type FigureRatio = "16:9" | "3:2" | "1:1";

type Picture = {
  /** The address of what it shows. */
  src: string;
  video?: never;
  poster?: never;
};
/** A short loop with no sound and one control, Pause or Play. The poster shows until it plays, and stays when motion is reduced. */
type Loop = {
  /** A short loop with no sound, in place of a picture. */
  video: string;
  /** The picture that stands until the video plays. */
  poster: string;
  src?: never;
};

/**
 * A picture or a short silent loop at a set shape, with words for people who cannot see it and an optional caption.
 * It loads when it nears the screen. `priority` loads it at once, for the first thing a page shows.
 */
export function Figure(props: (Picture | Loop) & {
  /** What it shows, for people who can't see it. */
  alt: string;
  /** The shape it keeps, width to height. */
  ratio: FigureRatio;
  /** What it shows, in words under or over it. */
  caption?: string;
  /** Loads at once, for what shows when the page opens. */
  priority?: boolean;
}) {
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

/** Plays once mounted, unless the reader asked for less motion: then the poster stands still. Pause stops it at any time. */
function FigureLoop(props: { video: string; poster: string; alt: string; priority?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.play().catch(() => {});
  }, []);
  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };
  return (
    <div className="interspan-figure-loop">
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
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <button type="button" className="interspan-figure-control" onClick={toggle}>
        {isPlaying ? say("Pause") : say("Play")}
      </button>
    </div>
  );
}
