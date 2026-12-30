import type { AvatarDecoration } from "./decoration-art";
import { gridOn, palettes, type Drawing } from "./pixel-grid";

// Plays pixel pictures at twelve frames a second, all on one timer. Only what is on screen in a tab in front is drawn, and
// the timer stops when nothing is. Asked for less motion, each stands at its still frame.

const FRAME = 1000 / 12;
const playing = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let still: MediaQueryList | undefined;

/** Starts or stops the timer by what there is to draw. */
function settle() {
  const isOn = playing.size > 0 && !document.hidden && !still?.matches;
  if (isOn) timer ??= setInterval(() => playing.forEach((next) => next()), FRAME);
  else {
    clearInterval(timer);
    timer = undefined;
  }
}
/** What was drawn on goes back to its still frame when less motion is asked for while it plays. */
const rests = new Set<() => void>();
function onStill() {
  if (still?.matches) rests.forEach((rest) => rest());
  settle();
}
function watch(rest: () => void) {
  if (rests.size === 0) {
    still = matchMedia("(prefers-reduced-motion: reduce)");
    still.addEventListener("change", onStill);
    document.addEventListener("visibilitychange", settle);
  }
  rests.add(rest);
  return () => {
    rests.delete(rest);
    if (rests.size > 0) return;
    still?.removeEventListener("change", onStill);
    document.removeEventListener("visibilitychange", settle);
  };
}

/**
 * Draws a picture on a canvas in the colors of what was earned, and plays it when it moves. The canvas is `cells` square,
 * or fills the box round it with cells of the size its stylesheet says (as its scroll margin, which is read in pixels).
 * Returns what ends it.
 */
export function playPixels(canvas: HTMLCanvasElement, picture: { draw: Drawing; still: number }, options: { tier: AvatarDecoration["tier"]; isMoving: boolean; cells?: number }) {
  const context = canvas.getContext("2d");
  const box = canvas.parentElement;
  if (!context || !box) return () => {};
  const colors = palettes[options.tier];
  let frame = picture.still;
  let image: ImageData | undefined;
  const draw = () => {
    if (!image) return;
    image.data.fill(0);
    picture.draw(gridOn(image), frame, colors);
    context.putImageData(image, 0, 0);
  };
  const next = () => {
    frame++;
    draw();
  };
  const size = (width: number, height: number) => {
    if (width < 1 || height < 1 || (image?.width === width && image.height === height)) return;
    canvas.width = width;
    canvas.height = height;
    image = context.createImageData(width, height);
    draw();
  };
  const fit = () => {
    const cell = parseFloat(getComputedStyle(canvas).scrollMarginTop);
    if (!(cell > 0)) return;
    const columns = Math.ceil(box.clientWidth / cell - 0.01), rows = Math.round(box.clientHeight / cell);
    // Whole cells: the last column may pass the edge, where it is cut.
    canvas.style.inlineSize = `${columns * cell}px`;
    size(columns, rows);
  };
  let resize: ResizeObserver | undefined;
  if (options.cells) size(options.cells, options.cells);
  else {
    fit();
    resize = new ResizeObserver(fit);
    resize.observe(box);
  }
  if (!options.isMoving) return () => resize?.disconnect();

  const unwatch = watch(() => {
    frame = picture.still;
    draw();
  });
  const seen = new IntersectionObserver((entries) => {
    if (entries.at(-1)?.isIntersecting) playing.add(next);
    else playing.delete(next);
    settle();
  });
  seen.observe(canvas);
  return () => {
    resize?.disconnect();
    seen.disconnect();
    playing.delete(next);
    settle();
    unwatch();
  };
}
