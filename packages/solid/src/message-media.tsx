import { createEffect, createSignal, Show, type JSX } from "solid-js";
import { Keyed } from "./keyed";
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

/** The pictures and videos of a message, without a box around them, as a messenger shows them. It goes in a MessageRunItem's `media`. */
export function MessageMedia(props: MessageMediaProps) {
  const [gone, setGone] = createSignal<readonly string[]>([]);
  const ratios = () => props.items.map(ratioOf);
  const layout = () => {
    const all = ratios();
    if (all.length === 1) return "one";
    if (all.length !== 2 || all.some((ratio) => ratio === undefined)) return "block";
    return all.every((ratio) => ratio! > 1.2) ? "stack" : "row";
  };
  return (
    <Show when={props.items.length}>
      <div class="interspan-message-media" data-layout={layout()} data-count={Math.min(props.items.length, SHOWN)}>
        <Keyed each={props.items.slice(0, SHOWN)} by={(item) => item.src}>
          {(item, index) => {
            const rest = () => (index() === SHOWN - 1 ? props.items.length - SHOWN : 0), ratio = () => ratioOf(item());
            const lose = () => setGone((now) => [...now, item().src]);
            const style = () => ({ "--interspan-media-ratio": ratio(), "--interspan-media-width": item().width ? `${item().width}px` : undefined }) as JSX.CSSProperties;
            return (
              <Show
                when={!gone().includes(item().src)}
                fallback={
                  <div class="interspan-message-media-item" data-gone="" data-sized={flag(ratio() !== undefined)} style={style()}>
                    <span>{item().name}</span>
                    <span>{say("This file is no longer available")}</span>
                  </div>
                }
              >
                <button
                  type="button"
                  class="interspan-message-media-item"
                  data-sized={flag(ratio() !== undefined)}
                  style={style()}
                  aria-label={rest() ? say("Open {name}, {count} more", { name: item().name, count: rest() }) : say("Open {name}", { name: item().name })}
                  onClick={() => props.onOpen(index())}
                >
                  <Show when={item().kind === "video"} fallback={<img src={item().src} alt={item().name} loading="lazy" decoding="async" onError={lose} />}>
                    <video src={`${item().src}#t=0.001`} preload="metadata" muted playsinline tabIndex={-1} aria-hidden="true" />
                  </Show>
                  <Show when={rest()} fallback={<Show when={item().kind === "video"}><VideoMark duration={item().duration} /></Show>}>
                    <span class="interspan-message-media-rest" aria-hidden="true">+{rest()}</span>
                  </Show>
                </button>
              </Show>
            );
          }}
        </Keyed>
      </div>
    </Show>
  );
}

/** 1:04. A tile needs no tenths. */
const lengthOf = (duration: number) => { const s = Math.max(1, Math.round(duration)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

function VideoMark(props: { duration?: number }) {
  return (
    <>
      <span class="interspan-message-media-play" aria-hidden="true" />
      {props.duration ? <span class="interspan-message-media-time">{lengthOf(props.duration)}</span> : null}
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
  let row: HTMLUListElement | undefined;
  // The one just added is in view.
  createEffect<number | undefined>((before) => {
    const count = props.items.length;
    if (before !== undefined && count > before && row) row.scrollLeft = row.scrollWidth;
    return count;
  });
  return (
    <ul ref={(el) => (row = el)} class="interspan-attachments" aria-label={props.label}>
      <Keyed each={props.items} by={(item) => item.id}>
        {(item) => {
          const Face = () => (
            <Show
              when={item().kind !== "file" && item().src}
              fallback={<><span class="interspan-attachment-name">{item().name}</span><Show when={item().detail}><span class="interspan-attachment-detail">{item().detail}</span></Show></>}
            >
              <Show when={item().kind === "video"} fallback={<img src={item().src} alt={item().name} decoding="async" />}>
                <video src={`${item().src}#t=0.001`} preload="metadata" muted playsinline tabIndex={-1} aria-hidden="true" />
                <VideoMark />
              </Show>
            </Show>
          );
          const kind = () => (item().src ? item().kind : "file");
          return (
            <li class="interspan-attachment" aria-busy={item().pending || undefined}>
              <Show when={item().onOpen} fallback={<div class="interspan-attachment-face" data-kind={kind()}><Face /></div>}>
                <button type="button" class="interspan-attachment-face" data-kind={kind()} aria-label={say("Open {name}", { name: item().name })} onClick={() => item().onOpen?.()}><Face /></button>
              </Show>
              <Show when={item().onRemove}>
                <button type="button" class="interspan-attachment-remove" aria-label={say("Remove {name}", { name: item().name })} onClick={() => item().onRemove?.()} />
              </Show>
            </li>
          );
        }}
      </Keyed>
    </ul>
  );
}
