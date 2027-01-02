"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flag } from "./flag";
import { say } from "./words";

export type MessageMediaItem = {
  /** What a picture or a video is read out as: its file name. */
  name: string;
  kind: "picture" | "video";
  src: string;
  /** Its own size in pixels. With both it has its place before it loads. */
  width?: number;
  height?: number;
  /** How long a video is, in seconds. */
  duration?: number;
};

export type MessageMediaProps = {
  /** One stands in its own shape, two beside or under each other, more as one block. */
  items: readonly MessageMediaItem[];
  /** Runs on a press with its place in `items`, so the page can show it large. */
  onOpen: (index: number) => void;
};

/** The most tiles one message draws. The last one counts the rest. */
const SHOWN = 4;
/** Width over height. A banner or a long page is cut to a shape that can be pressed. */
const ratioOf = (item: MessageMediaItem) => (item.width && item.height ? Math.min(2.5, Math.max(0.4, item.width / item.height)) : undefined);

/** The error event can come before hydration, so the mounted picture is looked at too. */
const isBroken = (image: HTMLImageElement | null) => !!image?.currentSrc && image.complete && !image.naturalWidth;

/** The pictures and videos of a message, without a box around them, as a messenger shows them. It goes in a MessageRunItem's `media`. */
export function MessageMedia(props: MessageMediaProps) {
  const { items } = props;
  const [gone, setGone] = useState<readonly string[]>([]);
  if (!items.length) return null;
  const ratios = items.map(ratioOf), isPair = items.length === 2 && ratios.every((ratio) => ratio !== undefined);
  const layout = items.length === 1 ? "one" : isPair ? (ratios.every((ratio) => ratio! > 1.2) ? "stack" : "row") : "block";
  return (
    <div className="interspan-message-media" data-layout={layout} data-count={Math.min(items.length, SHOWN)}>
      {items.slice(0, SHOWN).map((item, index) => {
        const rest = index === SHOWN - 1 ? items.length - SHOWN : 0, isGone = gone.includes(item.src), lose = () => setGone((now) => [...now, item.src]);
        const style = { "--interspan-media-ratio": ratios[index], "--interspan-media-width": item.width ? `${item.width}px` : undefined } as CSSProperties;
        if (isGone)
          return (
            <div key={index} className="interspan-message-media-item" data-gone="" data-sized={flag(ratios[index] !== undefined)} style={style}>
              <span>{item.name}</span>
              <span>{say("This file is no longer available")}</span>
            </div>
          );
        return (
          <button
            key={index}
            type="button"
            className="interspan-message-media-item"
            data-sized={flag(ratios[index] !== undefined)}
            style={style}
            aria-label={rest ? say("Open {name}, {count} more", { name: item.name, count: rest }) : say("Open {name}", { name: item.name })}
            onClick={() => props.onOpen(index)}
          >
            {item.kind === "video" ? (
              <video src={`${item.src}#t=0.001`} preload="metadata" muted playsInline tabIndex={-1} aria-hidden="true" />
            ) : (
              <img src={item.src} alt={item.name} loading="lazy" decoding="async" ref={(el) => void (isBroken(el) && lose())} onError={lose} />
            )}
            {rest ? <span className="interspan-message-media-rest" aria-hidden="true">+{rest}</span> : item.kind === "video" ? <VideoMark duration={item.duration} /> : null}
          </button>
        );
      })}
    </div>
  );
}

/** 1:04. A tile needs no tenths. */
const lengthOf = (duration: number) => { const s = Math.max(1, Math.round(duration)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

function VideoMark(props: { duration?: number }) {
  return (
    <>
      <span className="interspan-message-media-play" aria-hidden="true" />
      {props.duration ? <span className="interspan-message-media-time">{lengthOf(props.duration)}</span> : null}
    </>
  );
}

export type Attachment = {
  /** Tells it from the others. */
  id: string;
  /** Its file name. A file shows it, a picture or a video is read out as it. */
  name: string;
  kind: "picture" | "video" | "file";
  /** What to draw of a picture or a video. */
  src?: string;
  /** A file's kind and size, in a few words. */
  detail?: string;
  /** Still on its way: it stands back. */
  pending?: boolean;
  /** Shows it large. */
  onOpen?: () => void;
  /** Takes it off the message. */
  onRemove?: () => void;
};

export type AttachmentsProps = {
  /** Names the row for a screen reader. */
  label: string;
  items: readonly Attachment[];
};

/** What goes with the message being written, in one row that scrolls, each with its cross in the corner. It goes in a PromptBox's `attachments`. */
export function Attachments(props: AttachmentsProps) {
  const row = useRef<HTMLUListElement>(null), before = useRef(props.items.length), count = props.items.length;
  // The one just added is in view.
  useEffect(() => {
    if (count > before.current && row.current) row.current.scrollLeft = row.current.scrollWidth;
    before.current = count;
  }, [count]);
  return (
    <ul ref={row} className="interspan-attachments" aria-label={props.label}>
      {props.items.map((item) => {
        const face = item.kind === "file" || !item.src ? (
          <>
            <span className="interspan-attachment-name">{item.name}</span>
            {item.detail ? <span className="interspan-attachment-detail">{item.detail}</span> : null}
          </>
        ) : item.kind === "video" ? (
          <>
            <video src={`${item.src}#t=0.001`} preload="metadata" muted playsInline tabIndex={-1} aria-hidden="true" />
            <VideoMark />
          </>
        ) : <img src={item.src} alt={item.name} decoding="async" />;
        const shape = { className: "interspan-attachment-face", "data-kind": item.src ? item.kind : "file" };
        return (
          <li key={item.id} className="interspan-attachment" aria-busy={item.pending || undefined}>
            {item.onOpen ? <button type="button" {...shape} aria-label={say("Open {name}", { name: item.name })} onClick={item.onOpen}>{face}</button> : <div {...shape}>{face}</div>}
            {item.onRemove ? <button type="button" className="interspan-attachment-remove" aria-label={say("Remove {name}", { name: item.name })} onClick={item.onRemove} /> : null}
          </li>
        );
      })}
    </ul>
  );
}
