"use client";
import { useLayoutEffect, type RefObject } from "react";
import { measureNoMore, measureTogether } from "./layout-queue";

/**
 * How far a box's content runs past it, less the box's own end padding: what is really hidden. Content that is longer only
 * by that padding hides nothing, so the box gets data-fits and does not scroll (scroll.css), and never moves by a hair.
 * It only reads: `mark` writes data-fits, and data-still on a box with nothing hidden (scroll.css: it has no fade), once everything that is measured with it has been read (layout-queue.ts).
 */
export function measureOverflow(box: HTMLElement, axis: "x" | "y") {
  // A box that scrolls both ways is a canvas: it never trims a hair, so it is measured and left unmarked.
  const marks = box.getAttribute("data-axis") !== "both";
  if (marks && box.hasAttribute("data-fits")) box.removeAttribute("data-fits");
  const style = getComputedStyle(box);
  const past = axis === "x" ? box.scrollWidth - box.clientWidth : box.scrollHeight - box.clientHeight;
  const pad = parseFloat(axis === "x" ? style.paddingInlineEnd : style.paddingBlockEnd) || 0;
  // Two pixels of slack: a glyph's advance past the padding is side bearing, not ink.
  // Down the page, trimmed text (text-box) still counts its whole line box: the boxes themselves are what can be hidden.
  const hidden = past > 1 && (past - pad <= 2 || (axis === "y" && boxesFit(box))) ? 0 : past;
  return {
    hidden,
    mark: () => {
      if (!marks) return;
      box.toggleAttribute("data-fits", past > 1 && hidden === 0);
      box.toggleAttribute("data-still", hidden <= 1);
    },
  };
}

/** Whether every box in it ends inside it, whatever the line boxes of trimmed text below them do. */
function boxesFit(box: HTMLElement) {
  return endInside(box, box.getBoundingClientRect().top + box.clientHeight + 1 - box.scrollTop);
}

/** A box as tall as its parent can hold more than its height: where its own content runs past it, what it holds is asked too. */
function endInside(box: Element, edge: number): boolean {
  return Array.from(box.children).every(
    (child) =>
      child.getBoundingClientRect().bottom <= edge &&
      (child.scrollHeight - child.clientHeight <= 1 || getComputedStyle(child).overflowY !== "visible" || endInside(child, edge)),
  );
}

/**
 * Marks a scrolling region with data-scrolls while its content is longer than it, so it holds the wheel only then. A
 * region with nothing to scroll hands every wheel to the page.
 */
export function useScrollState(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const axis = el.getAttribute("data-axis");
      const found = axis === "both" ? [measureOverflow(el, "x"), measureOverflow(el, "y")] : [measureOverflow(el, axis === "x" ? "x" : "y")];
      return () => {
        found.forEach(({ mark }) => mark());
        el.toggleAttribute("data-scrolls", found.some(({ hidden }) => hidden > 1));
      };
    };
    const update = () => measureTogether(measure);
    update();
    // Text in a new font is wider or narrower, and an inline run is not something a ResizeObserver sees.
    void document.fonts?.ready.then(update);
    const resize = new ResizeObserver(update);
    resize.observe(el);
    for (const child of Array.from(el.children)) resize.observe(child);
    const mutation = new MutationObserver(update);
    mutation.observe(el, { childList: true, subtree: true });
    return () => {
      measureNoMore(measure);
      resize.disconnect();
      mutation.disconnect();
    };
  }, [ref]);
}
