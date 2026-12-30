// Whether the mouse itself moved. Once the page moves under a mouse that stands still, a browser says the mouse entered
// what is now there, and Safari says it moved too, to where it was. Neither is a reader pointing at it. The distance an
// event gives is no help: Chrome says 0 for a page's first move.
let last: { x: number; y: number } | undefined;
let hasMoved = false;
let isWatched = false;

/** Starts to follow the mouse, once for the page. */
export function watchMouse() {
  if (isWatched) return;
  isWatched = true;
  const follow = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hasMoved = e.clientX !== last?.x || e.clientY !== last.y;
    last = { x: e.clientX, y: e.clientY };
  };
  // On the way down, so it is known by the time the thing under the mouse is told.
  addEventListener("pointermove", follow, { capture: true, passive: true });
}

/** Whether this move, told now, took the mouse anywhere. */
export const isMouseMove = (e: { pointerType: string }) => e.pointerType === "mouse" && hasMoved;
