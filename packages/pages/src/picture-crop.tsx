"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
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
  const [shown, setShown] = useState<{ size: PictureSize; square: PictureSquare } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  // Several moves can come before the next drawing, so each starts from here and not from what was drawn.
  const now = useRef(shown);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const show = (size: PictureSize, square: PictureSquare) => {
    now.current = { size, square };
    setShown(now.current);
    props.onChange(square);
  };
  const change = (to: (size: PictureSize, square: PictureSquare) => PictureSquare) => {
    if (now.current) show(now.current.size, to(now.current.size, now.current.square));
  };
  const start = (img: HTMLImageElement) => {
    const size = { width: img.naturalWidth, height: img.naturalHeight };
    if (size.width && size.height) show(size, wholeSquare(size));
  };
  const at = (e: { clientX: number; clientY: number; currentTarget: Element }) => {
    const box = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
  };
  const lift = (e: PointerEvent) => void fingers.current.delete(e.pointerId);

  const latest = useRef({ change, start });
  useEffect(() => {
    latest.current = { change, start };
  });
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    // A picture that was there before the page could listen has no load to wait for.
    const img = el.querySelector("img");
    if (img?.complete && !now.current) latest.current.start(img);
    // Written by hand: a wheel listener of React's cannot keep the page still.
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const box = el.getBoundingClientRect();
      latest.current.change((size, square) =>
        zoomSquare(size, square, zoomOf(size, square) * Math.exp(-e.deltaY / 400), (e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height),
      );
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  return (
    <div className="interspan-picture-crop">
      <div
        ref={frame}
        className="interspan-picture-crop-frame"
        role="application"
        aria-label={say("{label}. Arrow keys move the picture.", { label: props.label })}
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          fingers.current.set(e.pointerId, at(e));
        }}
        onPointerMove={(e) => {
          if (!fingers.current.has(e.pointerId)) return;
          const from = gripOf(fingers.current.values());
          fingers.current.set(e.pointerId, at(e));
          const to = gripOf(fingers.current.values());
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
        <img src={props.src} alt="" draggable={false} onLoad={(e) => start(e.currentTarget)} style={shown ? placeOf(shown.size, shown.square) : undefined} />
      </div>
      <Slider
        label={say("Zoom")}
        min={1}
        max={MOST_ZOOM}
        step={0.01}
        value={shown ? zoomOf(shown.size, shown.square) : 1}
        onChange={(zoom) => change((size, square) => zoomSquare(size, square, zoom))}
      />
    </div>
  );
}
