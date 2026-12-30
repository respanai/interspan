"use client";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** The specimen at its own size when it fits, scaled down to fit when it does not. Hidden until measured, so it never jumps. */
export function GalleryFrame(props: { width?: "natural" | "line"; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useLayoutEffect(() => {
    const f = frame.current;
    const b = box.current;
    if (!f || !b) return;
    const fit = () => {
      const room = parseFloat(getComputedStyle(f).paddingTop) * 2;
      const fits = Math.min((f.clientWidth - room) / b.scrollWidth, (f.clientHeight - room) / b.scrollHeight);
      setScale(fits > 0.99 ? 1 : fits);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(f);
    watch.observe(b);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={frame} className="gallery-frame" inert>
      <div
        ref={box}
        className="gallery-specimen"
        data-width={props.width}
        style={{ scale: scale ?? 1, visibility: scale === null ? "hidden" : undefined }}
      >
        {props.children}
      </div>
    </div>
  );
}
