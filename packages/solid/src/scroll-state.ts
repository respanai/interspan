import { onCleanup, onMount } from "solid-js";

/**
 * How far a box's content runs past it, less the box's own end padding: what is really hidden. Content that is longer only
 * by that padding hides nothing, so the box gets data-fits and does not scroll (scroll.css), and never moves by a hair.
 */
export function measureOverflow(box: HTMLElement, axis: "x" | "y") {
  // A box that scrolls both ways is a canvas: it never trims a hair, so it is measured and left unmarked.
  const marks = box.getAttribute("data-axis") !== "both";
  if (marks) box.removeAttribute("data-fits");
  const style = getComputedStyle(box);
  const past = axis === "x" ? box.scrollWidth - box.clientWidth : box.scrollHeight - box.clientHeight;
  const pad = parseFloat(axis === "x" ? style.paddingInlineEnd : style.paddingBlockEnd) || 0;
  // Two pixels of slack: a glyph's advance past the padding is side bearing, not ink.
  // Down the page, trimmed text (text-box) still counts its whole line box: the boxes themselves are what can be hidden.
  const hidden = past > 1 && (past - pad <= 2 || (axis === "y" && boxesFit(box))) ? 0 : past;
  if (marks && past > 1 && hidden === 0) box.setAttribute("data-fits", "");
  return hidden;
}

/** Whether every box in it ends inside it, whatever the line boxes of trimmed text below them do. */
function boxesFit(box: HTMLElement) {
  const edge = box.getBoundingClientRect().top + box.clientHeight + 1;
  return Array.from(box.children).every((child) => child.getBoundingClientRect().bottom + box.scrollTop <= edge);
}

/**
 * Marks a scrolling region with data-scrolls while its content is longer than it, so it holds the wheel only then. A
 * region with nothing to scroll hands every wheel to the page.
 */
export function scrollState(el: () => HTMLElement | undefined) {
  onMount(() => {
    const region = el();
    if (!region) return;
    const update = () => {
      const axis = region.getAttribute("data-axis");
      const scrolls = axis === "both" ? measureOverflow(region, "x") > 1 || measureOverflow(region, "y") > 1 : measureOverflow(region, axis === "x" ? "x" : "y") > 1;
      if (scrolls) region.setAttribute("data-scrolls", "");
      else region.removeAttribute("data-scrolls");
    };
    update();
    // Text in a new font is wider or narrower, and an inline run is not something a ResizeObserver sees.
    void document.fonts?.ready.then(update);
    const resize = new ResizeObserver(update);
    resize.observe(region);
    for (const child of Array.from(region.children)) resize.observe(child);
    const mutation = new MutationObserver(update);
    mutation.observe(region, { childList: true, subtree: true });
    onCleanup(() => {
      resize.disconnect();
      mutation.disconnect();
    });
  });
}
