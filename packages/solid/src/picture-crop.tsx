import { createSignal, onCleanup, onMount } from "solid-js";
import { gripOf, gripSquare, keyMove, MOST_ZOOM, moveSquare, placeOf, wholeSquare, zoomOf, zoomSquare, type PictureSize, type PictureSquare } from "./picture-square";
import { Slider } from "./slider";
import { say } from "./words";

export type { PictureSquare };

/**
 * Picks the part of a picture that shows, such as a profile picture's: drag it in its frame, and zoom with the slider, a
 * wheel or two fingers. It starts with all of the picture's short side, and a new `src` starts over. `onChange` also runs
 * with that first square, so the page always holds what shows: draw it with
 * `drawImage(image, square.x, square.y, square.side, square.side, 0, 0, width, width)`.
 */
export function PictureCrop(props: {
  /** What it is, in a few words. Read out. */
  label: string;
  /** The picture. */
  src: string;
  /** Runs with the square that shows, in the picture's own pixels. */
  onChange: (square: PictureSquare) => void;
}) {
  const [shown, setShown] = createSignal<{ size: PictureSize; square: PictureSquare } | null>(null);
  let frame!: HTMLDivElement;
  let img!: HTMLImageElement;
  const fingers = new Map<number, { x: number; y: number }>();
  const show = (size: PictureSize, square: PictureSquare) => {
    setShown({ size, square });
    props.onChange(square);
  };
  const change = (to: (size: PictureSize, square: PictureSquare) => PictureSquare) => {
    const now = shown();
    if (now) show(now.size, to(now.size, now.square));
  };
  const start = () => {
    const size = { width: img.naturalWidth, height: img.naturalHeight };
    if (size.width && size.height) show(size, wholeSquare(size));
  };
  const at = (e: { clientX: number; clientY: number }) => {
    const box = frame.getBoundingClientRect();
    return { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  };
  const lift = (e: PointerEvent) => void fingers.delete(e.pointerId);

  onMount(() => {
    // A picture that was there before the page could listen has no load to wait for.
    if (img.complete && !shown()) start();
    // Written by hand, so it can keep the page still.
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const point = at(e);
      change((size, square) => zoomSquare(size, square, zoomOf(size, square) * Math.exp(-e.deltaY / 400), point.x, point.y));
    };
    frame.addEventListener("wheel", wheel, { passive: false });
    onCleanup(() => frame.removeEventListener("wheel", wheel));
  });

  const place = () => {
    const now = shown();
    return now ? placeOf(now.size, now.square) : undefined;
  };
  return (
    <div class="interspan-picture-crop">
      <div
        ref={frame}
        class="interspan-picture-crop-frame"
        role="application"
        aria-label={say("{label}. Arrow keys move the picture.", { label: props.label })}
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          fingers.set(e.pointerId, at(e));
        }}
        onPointerMove={(e) => {
          if (!fingers.has(e.pointerId)) return;
          const from = gripOf(fingers.values());
          fingers.set(e.pointerId, at(e));
          const to = gripOf(fingers.values());
          change((size, square) => gripSquare(size, square, from, to));
        }}
        onPointerUp={lift}
        onPointerCancel={lift}
        onLostPointerCapture={lift}
        onKeyDown={(e) => {
          const by = keyMove(e.key, e.shiftKey);
          if (!by) return;
          e.preventDefault();
          change((size, square) => moveSquare(size, square, ...by));
        }}
      >
        <img ref={img} src={props.src} alt="" draggable={false} onLoad={start} style={place()} />
      </div>
      <Slider
        label={say("Zoom")}
        min={1}
        max={MOST_ZOOM}
        step={0.01}
        value={zoomNow()}
        onChange={(zoom) => change((size, square) => zoomSquare(size, square, zoom))}
      />
    </div>
  );

  function zoomNow() {
    const now = shown();
    return now ? zoomOf(now.size, now.square) : 1;
  }
}
