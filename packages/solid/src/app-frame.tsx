import { children, onCleanup, onMount, Show, type JSX } from "solid-js";
import { flag } from "./flag";
import { focusStop } from "./focus-stop";
import { scrollState } from "./scroll-state";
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
export function AppFrame(props: {
  /** What the screen is, then its figures and switches, on one baseline. Stacked under the desktop width. A Heading with a line takes its switches as `actions`, so they sit on the title's line and not the line's. */
  toolbar: JSX.Element;
  /** Names the canvas for a screen reader: "Timeline", "Board". */
  label: string;
  /** A scale or header row over the work: times, days, columns. */
  axis?: JSX.Element;
  /** One quiet line under the canvas: where the work stands, a scrubber, the time zone. */
  status?: JSX.Element;
  /** An Inspector for what is chosen in the canvas, or nothing while nothing is. */
  inspector?: JSX.Element;
  /** The canvas itself, to scroll it from code (back to now). */
  canvasRef?: (el: HTMLDivElement) => void;
  /** The work draws itself for any width, as a list or a timeline with a phone's form. Without it the canvas keeps a working width under 1100 and scrolls sideways.
   * window: on a phone too the screen is as tall as the window and its status line holds at the foot, for work that fills what it is given. */
  fit?: boolean | "window";
  children: JSX.Element;
}) {
  let canvas!: HTMLDivElement;
  const inspector = children(() => props.inspector);
  focusStop(() => canvas, "scroll");
  scrollState(() => canvas);
  onMount(() => {
    // Two flags, written only when they change, so scrolling never restyles anything but the pinned edges.
    let x = false;
    let y = false;
    const mark = () => {
      const nextX = canvas.scrollLeft > 0;
      const nextY = canvas.scrollTop > 0;
      if (nextX !== x) canvas.toggleAttribute("data-scrolled-x", (x = nextX));
      if (nextY !== y) canvas.toggleAttribute("data-scrolled-y", (y = nextY));
    };
    mark();
    canvas.addEventListener("scroll", mark, { passive: true });
    onCleanup(() => canvas.removeEventListener("scroll", mark));
  });
  return (
    <div class="interspan-app-frame" data-inspector={flag(!!inspector())} data-fit={props.fit === "window" ? "window" : flag(props.fit)}>
      <div class="interspan-app-frame-bar">{props.toolbar}</div>
      <div class="interspan-app-frame-body">
        <div class="interspan-scroll-frame interspan-app-frame-canvas">
          <div
            ref={(el) => {
              canvas = el;
              props.canvasRef?.(el);
            }}
            class="interspan-scroll"
            data-axis="both"
            data-interspan-canvas=""
            role="region"
            aria-label={props.label}
          >
            <div class="interspan-app-frame-work">
              <Show when={props.axis}>
                <div class="interspan-app-frame-axis">{props.axis}</div>
              </Show>
              {props.children}
            </div>
          </div>
          <ScrollThumb axis="y" />
          <ScrollThumb axis="x" />
        </div>
        <Show when={inspector()}>
          <div class="interspan-app-frame-side">{inspector()}</div>
        </Show>
        <Show when={props.status}>
          <div class="interspan-app-frame-status">{props.status}</div>
        </Show>
      </div>
    </div>
  );
}
