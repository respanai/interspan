"use client";
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { flag } from "./flag";
import { useFocusStop } from "./focus-stop";
import { useScrollState } from "./scroll-state";
import { ScrollThumb } from "./scroll-thumb";

/**
 * One screen to work in, like an app: a toolbar on top, a canvas under it that scrolls both ways on its own, and a status
 * bar at its foot. Put it in a Page with layout="screen", which gives it the window under the header on a desktop.
 * While something in the canvas is chosen, `inspector` lies over the canvas's right, from the toolbar's line down to the
 * status bar's: the canvas keeps its width, so what is drawn under it never moves or redraws. Under the desktop width it
 * lies over the screen's right under the header, and on a phone over the whole screen, until closed.
 * `axis` holds still at the canvas's top while the work scrolls up and down under it, and moves sideways with the work.
 * Anything else in the canvas that should hold still (a name column) is sticky at left 0: the canvas is what it sticks to.
 * The canvas starts 8 left of the toolbar and the work 8 in from it, so a mark can hang outside the work. The canvas is
 * its own layer: nothing sticky in it paints over the inspector, whatever its z-index. Find it from code by
 * [data-interspan-canvas], or pass canvasRef. It marks data-scrolled-x and data-scrolled-y once the work has moved, so a
 * pinned edge can show its hairline then.
 */
export function AppFrame({ canvasRef: outerRef, ...props }: {
  /** What the screen is, then its figures and switches, on one baseline. Stacked under the desktop width. A Heading with a line takes its switches as `actions`, so they sit on the title's line and not the line's. */
  toolbar: ReactNode;
  /** Names the canvas for a screen reader: "Timeline", "Board". */
  label: string;
  /** A scale or header row over the work: times, days, columns. */
  axis?: ReactNode;
  /** One quiet line under the canvas: where the work stands, a scrubber, the time zone. */
  status?: ReactNode;
  /** An Inspector for what is chosen in the canvas, or nothing while nothing is. */
  inspector?: ReactNode;
  /** The canvas itself, to scroll it from code (back to now). */
  canvasRef?: RefObject<HTMLDivElement | null>;
  /** The work draws itself for any width, as a list or a timeline with a phone's form. Without it the canvas keeps a working width under 1100 and scrolls sideways.
   * window: under 1100 too the screen is as tall as the window and its status line holds at the foot, for work that fills what it is given. */
  fit?: boolean | "window";
  children: ReactNode;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  useFocusStop(canvas, "scroll");
  useScrollState(canvas);
  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    if (outerRef) outerRef.current = el;
    // Two flags, written only when they change, so scrolling never restyles anything but the pinned edges.
    let x = false;
    let y = false;
    const mark = () => {
      const nextX = el.scrollLeft > 0;
      const nextY = el.scrollTop > 0;
      if (nextX !== x) el.toggleAttribute("data-scrolled-x", (x = nextX));
      if (nextY !== y) el.toggleAttribute("data-scrolled-y", (y = nextY));
    };
    mark();
    el.addEventListener("scroll", mark, { passive: true });
    return () => {
      el.removeEventListener("scroll", mark);
      if (outerRef) outerRef.current = null;
    };
  }, [outerRef]);
  return (
    <div className="interspan-app-frame" data-inspector={flag(!!props.inspector)} data-fit={props.fit === "window" ? "window" : flag(props.fit)}>
      <div className="interspan-app-frame-bar">{props.toolbar}</div>
      <div className="interspan-app-frame-body">
        <div className="interspan-scroll-frame interspan-app-frame-canvas">
          <div ref={canvas} className="interspan-scroll" data-axis="both" data-interspan-canvas="" role="region" aria-label={props.label}>
            <div className="interspan-app-frame-work">
              {props.axis ? <div className="interspan-app-frame-axis">{props.axis}</div> : null}
              {props.children}
            </div>
          </div>
          <ScrollThumb axis="y" />
          <ScrollThumb axis="x" />
        </div>
        {props.inspector ? <div className="interspan-app-frame-side">{props.inspector}</div> : null}
        {props.status ? <div className="interspan-app-frame-status">{props.status}</div> : null}
      </div>
    </div>
  );
}
