"use client";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { say } from "../words";

export type RailItem = { name: string; href: string; items?: { name: string; href: string }[] };

/** How far below the top of the window a heading may sit and still count as the part being read: Interspan's own line. */
const READING_LINE = 64;

/**
 * The page's contents as a rail, as Interspan's Contents rail, with one more level: the part being read opens to show
 * the headings inside it. Only that part is open, so the rail stays short. It takes Interspan's own classes, so type,
 * rows and the way the rows close up on a short window are Interspan's.
 */
export function Rail({ items }: { items: RailItem[] }) {
  const [current, setCurrent] = useState(items[0]?.href);
  // A part chosen from the rail stays current until the reader scrolls on their own.
  const chosen = useRef<string | null>(null);
  useEffect(() => {
    const targets = items
      .flatMap((item) => [item, ...(item.items ?? [])])
      .map((item) => ({ href: item.href, element: document.getElementById(item.href.slice(1)) }))
      .filter((target): target is { href: string; element: HTMLElement } => target.element !== null);
    if (!targets.length) return;
    const update = () => {
      if (chosen.current) return setCurrent(chosen.current);
      // A heading in a tab that is not open has no place on the page.
      const shown = targets.filter((target) => target.element.getClientRects().length > 0);
      const first = shown[0],
        last = shown[shown.length - 1];
      if (!first || !last) return;
      // At the end the last part is current, even when it is too short to reach the reading line.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1)
        return setCurrent(last.href);
      const passed = shown.filter((target) => target.element.getBoundingClientRect().top <= READING_LINE);
      setCurrent((passed.at(-1) ?? first).href);
    };
    const release = () => {
      chosen.current = null;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    for (const kind of ["wheel", "touchstart", "keydown"]) window.addEventListener(kind, release, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      for (const kind of ["wheel", "touchstart", "keydown"]) window.removeEventListener(kind, release);
    };
  }, [items]);
  function go(event: MouseEvent, href: string) {
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    history.replaceState(null, "", href);
    chosen.current = href;
    setCurrent(href);
  }
  const link = (item: { name: string; href: string }, here: boolean) => (
    <a href={item.href} aria-current={here ? "location" : undefined} onClick={(event) => go(event, item.href)}>
      {item.name}
    </a>
  );
  // The rows close up to fit the window as if the longest part were open, so opening a part never changes their height.
  const count = items.length + Math.max(0, ...items.map((item) => item.items?.length ?? 0));
  return (
    <nav
      className="interspan-contents interspan-docs-rail"
      aria-label={say("On this page")}
      data-rail=""
      style={{ "--interspan-contents-count": count } as CSSProperties}
    >
      <ol>
        {items.map((item) => {
          const open = item.href === current || (item.items ?? []).some((sub) => sub.href === current);
          return (
            <li key={item.href}>
              {link(item, open)}
              {open && item.items?.length ? (
                <ol>
                  {item.items.map((sub) => (
                    <li key={sub.href}>{link(sub, sub.href === current)}</li>
                  ))}
                </ol>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
