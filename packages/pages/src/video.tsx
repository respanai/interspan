"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { flag } from "./flag";
import { Kbd } from "./kbd";
import { say } from "./words";
import { formatVideoTime } from "./video-time";

/** A fixed shape, the clip's own as width over height (2.56), or fill: as big as the box it is put in, both ways. */
export type VideoAspect = "16/9" | "4/3" | "1/1" | "9/16" | "fill" | number;
export type VideoRotation = 0 | 90 | 180 | 270;

export { formatVideoTime };

/**
 * The frame a video plays in: black in both modes, a fixed shape whatever the video's own, the picture letterboxed inside
 * it, so nothing moves while it loads. Put the app's own <video> in it as children; the app keeps it by ref and owns
 * playing. `overlay` is drawn over the picture (boxes, a region being drawn, tracks) and turns with it when `rotation`
 * turns the picture. `chip` is a word or two in the top corner (the camera), upright on a shade. `bar` is a VideoBar along the foot.
 */
export function VideoFrame(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** The shape of the frame, whatever the video's own. */
  aspect?: VideoAspect;
  /** How far the picture is turned. */
  rotation?: VideoRotation;
  /** Drawn over the picture, and turned with it. */
  overlay?: ReactNode;
  /** A word or two in the top corner. */
  chip?: string;
  /** The controls along its foot: a VideoBar. */
  bar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure
      className="interspan-video"
      aria-label={props.label}
      data-aspect={typeof props.aspect === "number" ? "ratio" : (props.aspect ?? "16/9")}
      style={typeof props.aspect === "number" ? ({ "--interspan-video-ratio": props.aspect } as CSSProperties) : undefined}
    >
      <div className="interspan-video-picture" data-rotation={props.rotation ?? 0}>
        {props.children}
        {props.overlay ? <div className="interspan-video-overlay">{props.overlay}</div> : null}
      </div>
      {props.chip ? <div className="interspan-video-chip">{props.chip}</div> : null}
      {props.bar}
    </figure>
  );
}

type BarBase = {
  /** Whether it plays now. */
  playing: boolean;
  /** Runs with what a press asks for: true to play. */
  onPlay: (playing: boolean) => void;
  /** Seconds played, or for live, seconds since it started. */
  time: number;
  /** Keep the picture clear, while the app draws on it or has nothing to play. */
  hidden?: boolean;
};
type BarTools = {
  /** The page's shortcut for play and pause (Space, K), shown as a cap after it. None when the page binds none. */
  playKeys?: string;
  /** Speeds to step through, and the one playing. A press moves to the next. */
  rate?: { value: number; options: readonly number[]; onChange: (rate: number) => void };
  /** Quarter turns. Once turned, the angle shows beside the button and a press on it turns back. */
  rotation?: { value: VideoRotation; onChange: (rotation: VideoRotation) => void };
  /** The page's own presses, after the tools (Copy link), drawn as the bar's controls so they read on the picture. `keys` shows
   * the page's shortcut for it as a cap, as `playKeys` does for play; the page binds both. */
  actions?: readonly { label: string; onPress: () => void; keys?: string }[];
};

/**
 * The controls inside a VideoFrame, along its foot: a scrubber on the bottom edge, play with the page's key for it and the time on the
 * left, speed, rotation and the page's actions on the right. Shown while paused, pointed at or focused; out of the way
 * while playing. Every press keeps focus where it was, so the page's keys keep working.
 * clip: a recorded video. tile: a small one in a grid, the scrubber and play only. live: a stream, no scrubber, a Live
 * mark and the time since it started.
 */
export function VideoBar(
  props: BarBase &
    (({
      /** What it is for. See the note over the component. */
      kind: "clip";
      /** How long it is, in seconds. */
      duration: number;
      /** Runs with the time, in seconds, to go to. */
      onSeek: (time: number) => void;
    } & BarTools) | {
      /** What it is for. See the note over the component. */
      kind: "tile";
      /** How long it is, in seconds. */
      duration: number;
      /** Runs with the time, in seconds, to go to. */
      onSeek: (time: number) => void;
    } | ({
      /** What it is for. See the note over the component. */
      kind: "live";
    } & BarTools)),
) {
  const tools = props.kind === "tile" ? undefined : props;
  const keep = (e: PointerEvent) => e.preventDefault();
  return (
    <div className="interspan-video-bar" data-kind={props.kind} data-playing={flag(props.playing)} data-hidden={flag(props.hidden)} inert={props.hidden || undefined}>
      {props.kind === "live" ? null : <Scrubber time={props.time} duration={props.duration} onSeek={props.onSeek} />}
      <div className="interspan-video-tools">
        <button type="button" className="interspan-video-control" aria-label={props.playing ? say("Pause") : say("Play")} onPointerDown={keep} onClick={() => props.onPlay(!props.playing)}>
          <span className="interspan-video-glyph" data-glyph={props.playing ? "pause" : "play"} aria-hidden="true" />
          {tools?.playKeys ? <Kbd>{tools.playKeys}</Kbd> : null}
        </button>
        {props.kind === "live" ? (
          <span className="interspan-video-time">
            <span className="interspan-video-live">{say("Live")}</span> {formatVideoTime(props.time)}
          </span>
        ) : (
          <span className="interspan-video-time">
            {formatVideoTime(props.time)}
            {props.kind === "clip" ? <span className="interspan-video-time-total"> / {formatVideoTime(props.duration)}</span> : null}
          </span>
        )}
        {tools?.rotation || tools?.rate || tools?.actions?.length ? (
          <span className="interspan-video-end">
            {tools.rotation && tools.rotation.value !== 0 ? (
              <button type="button" className="interspan-video-control" aria-label={say("Turn back upright")} onPointerDown={keep} onClick={() => tools.rotation?.onChange(0)}>
                {tools.rotation.value}°
              </button>
            ) : null}
            {tools.rotation ? (
              <button
                type="button"
                className="interspan-video-control"
                data-square=""
                aria-label={say("Turn a quarter")}
                onPointerDown={keep}
                onClick={() => tools.rotation?.onChange((((tools.rotation.value + 90) % 360) as VideoRotation))}
              >
                <span className="interspan-video-glyph" data-glyph="rotate" aria-hidden="true" />
              </button>
            ) : null}
            {tools.rate ? (
              <button
                type="button"
                className="interspan-video-control"
                aria-label={say("Speed {value}×, change", { value: tools.rate.value })}
                onPointerDown={keep}
                onClick={() => {
                  const rate = tools.rate;
                  if (!rate) return;
                  const at = rate.options.indexOf(rate.value);
                  rate.onChange(rate.options[(at + 1) % rate.options.length] ?? rate.value);
                }}
              >
                {tools.rate.value}×
              </button>
            ) : null}
            {tools.actions?.map((action) => (
              <button key={action.label} type="button" className="interspan-video-control" data-word="" onPointerDown={keep} onClick={action.onPress}>
                {action.label}
                {action.keys ? <Kbd>{action.keys}</Kbd> : null}
              </button>
            ))}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** The scrubber: a hairline along the foot that thickens under a pointer. Press or drag to seek; the time under the
 * pointer shows above it. With keys focused on it, the arrows step a second and Home and End go to either end. */
function Scrubber(props: { time: number; duration: number; onSeek: (time: number) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const share = props.duration > 0 ? Math.min(1, Math.max(0, props.time / props.duration)) : 0;
  const at = (clientX: number) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || props.duration <= 0) return 0;
    return Math.min(1, Math.max(0, (clientX - box.left) / box.width));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[e.key];
    if (step !== undefined) props.onSeek(Math.min(props.duration, Math.max(0, props.time + step)));
    else if (e.key === "Home") props.onSeek(0);
    else if (e.key === "End") props.onSeek(props.duration);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <div
      ref={track}
      className="interspan-video-scrubber"
      role="slider"
      tabIndex={0}
      aria-label={say("Seek")}
      aria-valuemin={0}
      aria-valuemax={Number(props.duration.toFixed(1))}
      aria-valuenow={Number(props.time.toFixed(1))}
      aria-valuetext={formatVideoTime(props.time)}
      data-dragging={flag(isDragging)}
      style={{ "--interspan-video-share": share, "--interspan-video-hover": hover ?? 0 } as CSSProperties}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsDragging(true);
        props.onSeek(at(e.clientX) * props.duration);
      }}
      onPointerMove={(e) => {
        setHover(at(e.clientX));
        if (isDragging) props.onSeek(at(e.clientX) * props.duration);
      }}
      onPointerLeave={() => setHover(null)}
      onPointerUp={() => setIsDragging(false)}
      onPointerCancel={() => setIsDragging(false)}
      onKeyDown={onKey}
    >
      <span className="interspan-video-track" aria-hidden="true">
        <span className="interspan-video-played" />
      </span>
      {hover === null ? null : (
        <span className="interspan-video-tip" aria-hidden="true">
          {formatVideoTime(hover * props.duration)}
        </span>
      )}
    </div>
  );
}

/** A row under a VideoFrame for the tools that belong to the video but not inside it (a tool switch, zoom, the clip's
 * name), as wide as the frame: start on the left, end on the right. */
export function VideoToolbar(props: {
  /** The tools on the left. */
  start?: ReactNode;
  /** The tools on the right. */
  end?: ReactNode;
}) {
  return (
    <div className="interspan-video-toolbar">
      <div className="interspan-video-toolbar-start">{props.start}</div>
      <div className="interspan-video-toolbar-end">{props.end}</div>
    </div>
  );
}
