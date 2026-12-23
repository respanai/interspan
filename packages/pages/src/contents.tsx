"use client";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { readFrom } from "./tab-stops";
import { headingOf } from "./anchor";
import { zoomAt } from "./zoom";
import { say } from "./words";

export type ContentsItem = { name: string; href: string };

/** How far below the top of its scroller a heading may sit and still count as the part being read. */
const READING_LINE = 64;

/**
 * The parts of the page you are reading, as links to them.
 * The part on screen is marked as you scroll, in the window or in any box that scrolls, and a link takes you there.
 * A long list can run down two columns: the first fills before the second starts. On a phone it is one again.
 * As a rail it stands beside the text and stays in view while the text scrolls past: put it in a column as tall as
 * the text. Its rows close up on a short window so the whole list is always in view. On a phone it is a plain list.
 */
export function Contents(props: {
  /** What it holds, in order. */
  items: ContentsItem[];
} & ({
  /** Two for a long list: the first fills before the second starts. */
  columns?: 1 | 2;
  rail?: never;
} | {
  /** Stands beside the text and stays in view while it scrolls. */
  rail: true;
  columns?: never;
})) {
  const [current, setCurrent] = useState(props.items[0]?.href);
  // A part chosen from the list stays current until the reader scrolls on their own.
  const chosen = useRef<string | null>(null);

  useEffect(() => {
    const targets = props.items
      .map((item) => ({ href: item.href, element: headingOf(item.href) }))
      .filter((t): t is { href: string; element: HTMLElement } => t.element !== null);
    const first = targets[0];
    const last = targets[targets.length - 1];
    if (!first || !last) return;
    const scroller = scrollParent(first.element);
    const update = () => {
      if (chosen.current) return setCurrent(chosen.current);
      const top = scroller ? scroller.getBoundingClientRect().top : 0;
      const atEnd = scroller
        ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      // At the end the last part is current, even when it is too short to reach the reading line.
      if (atEnd) return setCurrent(last.href);
      const passed = targets.filter((t) => (t.element.getBoundingClientRect().top - top) / zoomAt(t.element) <= READING_LINE);
      setCurrent((passed.at(-1) ?? first).href);
    };
    const release = () => {
      chosen.current = null;
    };
    update();
    const source = scroller ?? window;
    source.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    for (const kind of ["wheel", "touchstart", "keydown"] as const) window.addEventListener(kind, release, { passive: true });
    return () => {
      source.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      for (const kind of ["wheel", "touchstart", "keydown"] as const) window.removeEventListener(kind, release);
    };
  }, [props.items]);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    const target = headingOf(href);
    if (!target) return;
    e.preventDefault();
    const scroller = scrollParent(target);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (scroller) {
      // Only the box moves: the window stays where the reader left it.
      const offset = (target.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / zoomAt(scroller);
      scroller.scrollBy({ top: offset, behavior: still ? "auto" : "smooth" });
    } else {
      target.scrollIntoView({ behavior: still ? "auto" : "smooth" });
      history.replaceState(null, "", href);
    }
    readFrom(target);
    chosen.current = href;
    setCurrent(href);
  };

  // One heading is no contents: a rail with fewer than two places to go stays empty, and the page gives its column to the text.
  if (props.rail && props.items.length < 2) return null;
  return (
    <nav
      className="interspan-contents"
      aria-label={say("On this page")}
      data-rail={props.rail ? "" : undefined}
      style={props.rail ? ({ "--interspan-contents-count": props.items.length } as CSSProperties) : undefined}
    >
      <ol
        data-columns={props.columns === 2 ? 2 : undefined}
        style={props.columns === 2 ? ({ "--interspan-contents-rows": Math.ceil(props.items.length / 2) } as CSSProperties) : undefined}
      >
        {props.items.map((item) => (
          <li key={item.href}>
            <a href={item.href} aria-current={item.href === current ? "location" : undefined} onClick={(e) => go(e, item.href)}>
              {item.name}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The nearest box that scrolls, or null for the window. */
function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}
