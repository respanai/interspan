import type { AvatarDecoration } from "./decoration-art";
import { gridOn, palettes, type Drawing } from "./pixel-grid";

// Plays pixel pictures at twelve frames a second, all on one timer. Only what is on screen in a tab in front is drawn, and
// the timer stops when nothing is. A picture plays for just under five seconds as it comes into view, then only while it is
// pointed at, and rests where it is. Asked for less motion, each stands at its still frame.

const FRAME = 1000 / 12;
/** How many frames it plays for by itself. What moves for more than five seconds must have a way to stop it. */
const OPENING = 58;
/** Where each canvas is, so it goes on from there when what plays it changes. */
const places = new WeakMap<HTMLCanvasElement, { picture: object; frame: number }>();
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

/** Tells when the pointer is on what a canvas belongs to: a choice in a picker, a theme's tile or scene, a banner's scene or picture, an Avatar alone, or an update button. */
function watchPointer(canvas: HTMLCanvasElement, tell: (isOver: boolean) => void) {
  const host = canvas.closest(".interspan-decoration-option") ?? canvas.closest(".interspan-profile-banner") ?? canvas.closest(".interspan-theme-option") ?? canvas.closest(".interspan-theme-scene") ?? canvas.closest(".interspan-avatar") ?? canvas.closest(".interspan-update");
  if (!host) return () => {};
  const isBanner = host.matches(".interspan-profile-banner");
  // Words under a banner are for reading: only its scene and its picture play it.
  const isPart = (at: Element) => (isBanner ? at.closest(".interspan-profile-banner-scene, .interspan-avatar-mark") !== null : !host.querySelector("input:disabled"));
  const over = (event: Event) => {
    if ((event as PointerEvent).pointerType === "mouse" && event.target instanceof Element) tell(isPart(event.target));
  };
  const leave = () => tell(false);
  host.addEventListener("pointerover", over);
  host.addEventListener("pointerleave", leave);
  if (matchMedia("(hover: hover)").matches && !isBanner && host.matches(":hover")) tell(isPart(host));
  return () => {
    host.removeEventListener("pointerover", over);
    host.removeEventListener("pointerleave", leave);
  };
}

/**
 * Draws a picture on a canvas in the colors of what was earned, or with no tier in its own. It plays while pointed at, and first by itself when `opens`. The canvas is `cells` square,
 * or fills the box round it with cells of the size its stylesheet says (as its scroll margin, which is read in pixels).
 * Returns what ends it.
 */
export function playPixels(canvas: HTMLCanvasElement, picture: { draw: Drawing; still: number; loop?: number }, options: { tier?: AvatarDecoration["tier"]; opens: boolean; cells?: number }) {
  const context = canvas.getContext("2d");
  const box = canvas.parentElement;
  if (!context || !box) return () => {};
  const colors = palettes[options.tier ?? "common"];
  const known = places.get(canvas);
  const place = known?.picture === picture ? known : { picture, frame: picture.still };
  places.set(canvas, place);
  let image: ImageData | undefined;
  const draw = () => {
    if (!image) return;
    image.data.fill(0);
    picture.draw(gridOn(image), place.frame, colors);
    context.putImageData(image, 0, 0);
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

  let left = options.opens ? OPENING : 0;
  let isSeen = false, isOver = false;
  // A picture with a `loop` goes on to the loop's end, so it never rests halfway.
  const isWhole = () => !picture.loop || place.frame % picture.loop === 0 || still?.matches === true;
  const next = () => {
    place.frame++;
    draw();
    if (left > 0) left--;
    if (left === 0 && !isOver && isWhole()) play();
  };
  const play = () => {
    if (isSeen && (isOver || left > 0 || !isWhole())) playing.add(next);
    else playing.delete(next);
    settle();
  };
  const unwatch = watch(() => {
    place.frame = picture.still;
    left = 0;
    draw();
  });
  const seen = new IntersectionObserver((entries) => {
    isSeen = entries.at(-1)?.isIntersecting ?? false;
    play();
  });
  seen.observe(canvas);
  const unpoint = watchPointer(canvas, (now) => {
    if (now === isOver) return;
    isOver = now;
    play();
  });
  return () => {
    resize?.disconnect();
    seen.disconnect();
    unpoint();
    playing.delete(next);
    settle();
    unwatch();
  };
}
