"use client";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentType, type FocusEvent } from "react";
import { Button, Mode, Row, Stack, type ModeName } from "interspan/pages";
import type { PieceProps } from "@/pieces/beat";
import Actions from "@/pieces/actions";
import ApiKey from "@/pieces/api-key";
import Budget from "@/pieces/budget";
import Cost from "@/pieces/cost";
import Datasets from "@/pieces/datasets";
import DeleteProject from "@/pieces/delete-project";
import Endpoints from "@/pieces/endpoints";
import Evals from "@/pieces/evals";
import Faq from "@/pieces/faq";
import Filters from "@/pieces/filters";
import Install from "@/pieces/install";
import InstallTabs from "@/pieces/install-tabs";
import Live, { LiveCorner } from "@/pieces/live";
import Logs from "@/pieces/logs";
import Models from "@/pieces/models";
import Notices from "@/pieces/notices";
import Notifications from "@/pieces/notifications";
import Playground from "@/pieces/playground";
import Providers from "@/pieces/providers";
import Region from "@/pieces/region";
import Requests from "@/pieces/requests";
import RequestTabs from "@/pieces/request-tabs";
import Review from "@/pieces/review";
import Shortcuts from "@/pieces/shortcuts";
import SignIn from "@/pieces/sign-in";
import Spend from "@/pieces/spend";
import Team from "@/pieces/team";
import Tokens from "@/pieces/tokens";
import Uptime from "@/pieces/uptime";
import Usage from "@/pieces/usage";
import Verify from "@/pieces/verify";

/** How one piece gives way to the next in its place: a crossfade, a short rise, a wipe down from the top, a slide in from the side. */
type Way = "fade" | "rise" | "wipe" | "slide";
/** A piece in a place. beats: how many times the wall moves it on before the next piece takes the place (1 when left out).
 *  mode: the piece shown in that mode whatever the page's mode is. */
type Act = { Piece: ComponentType<PieceProps>; beats?: number; mode?: ModeName };
type Slot = { name: string; way: Way; acts: Act[] };

/** In reading order down each column. Beside each other: never two charts, two forms or two tables. */
const SLOTS: Slot[] = [
  { name: "Usage", way: "fade", acts: [{ Piece: Usage, beats: 8 }] },
  { name: "Get started", way: "rise", acts: [{ Piece: Install }, { Piece: ApiKey }] },
  { name: "Notices", way: "fade", acts: [{ Piece: Notices, beats: 4 }] },
  { name: "Tables", way: "wipe", acts: [{ Piece: Models }, { Piece: Logs }] },
  { name: "Live video", way: "fade", acts: [{ Piece: Live }, { Piece: LiveCorner }] },
  { name: "Call", way: "slide", acts: [{ Piece: RequestTabs, beats: 3 }, { Piece: Playground, beats: 3 }] },
  { name: "Limits", way: "wipe", acts: [{ Piece: Budget, beats: 4 }, { Piece: Uptime }] },
  { name: "Spend", way: "fade", acts: [{ Piece: Spend, mode: "light" }, { Piece: Spend, mode: "dark" }] },
  { name: "Filters", way: "fade", acts: [{ Piece: Filters }] },
  { name: "People", way: "rise", acts: [{ Piece: SignIn }, { Piece: Team }, { Piece: Notifications }] },
  { name: "Evals", way: "fade", acts: [{ Piece: Evals, beats: 7 }] },
  { name: "Questions", way: "fade", acts: [{ Piece: Faq }] },
  { name: "Actions", way: "fade", acts: [{ Piece: Actions }, { Piece: Cost }] },
  { name: "Review queue", way: "fade", acts: [{ Piece: Review, beats: 8 }] },
  { name: "Endpoints", way: "slide", acts: [{ Piece: Endpoints }, { Piece: InstallTabs }] },
  { name: "Tokens", way: "wipe", acts: [{ Piece: Tokens }, { Piece: Providers }] },
  { name: "Verify", way: "rise", acts: [{ Piece: Verify }, { Piece: DeleteProject }, { Piece: Shortcuts }] },
  { name: "Requests", way: "fade", acts: [{ Piece: Requests, beats: 3 }] },
  { name: "Datasets", way: "fade", acts: [{ Piece: Datasets }] },
  { name: "Region", way: "fade", acts: [{ Piece: Region }] },
];

/** How often something on the wall changes. One place at a time, never two at once. */
const TICK = 1600;

const beatsOf = (slot: Slot) => slot.acts.reduce((n, a) => n + (a.beats ?? 1), 0);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** The places that change, visited in a fixed order that hops across the columns, so two changes in a row are never neighbours. */
const MOVING = SLOTS.flatMap((s, i) => (beatsOf(s) > 1 ? [i] : []));
const STRIDE = (() => {
  let k = Math.round(MOVING.length / 4) + 1;
  while (gcd(k, MOVING.length) !== 1) k++;
  return k;
})();
const ORDER = MOVING.map((_, i) => MOVING[(i * STRIDE) % MOVING.length]!);

/** Which act a place is on after `count` moves, and the beat each act last had, so a piece fading out keeps its last state. */
function stateOf(slot: Slot, count: number) {
  const total = beatsOf(slot);
  const cycle = Math.floor(count / total);
  let at = count % total;
  let open = 0;
  const beats = slot.acts.map((act, i) => {
    const b = act.beats ?? 1;
    if (at >= 0 && at < b) {
      open = i;
      const beat = cycle * b + at;
      at = -1;
      return beat;
    }
    const passed = at >= b;
    if (at >= 0) at -= b;
    return passed ? cycle * b + b - 1 : Math.max(0, cycle * b - 1);
  });
  return { open, beats };
}

const subscribeMotion = (onChange: () => void) => {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
/** Still for anyone who asks for less motion, and still until the page is live. */
const useIsStill = () =>
  useSyncExternalStore(
    subscribeMotion,
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );

/**
 * The wall: small finished pieces, live, made only of components, each on a hairline and nothing more. One place changes
 * at a time: a piece moves on by itself (a tab, a count, a range) or gives way to the next piece. Never the place under the
 * pointer or holding focus, never while the wall is out of view, and never for anyone who asks for less motion.
 * cut: the home page's wall, cut at a fixed height and fading out, with the way to the rest under it.
 */
export function Wall(props: { cut?: boolean }) {
  const [counts, setCounts] = useState(() => SLOTS.map(() => 0));
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const isStill = useIsStill();
  const wallRef = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const held = useRef(new Set<string>());
  const buried = useRef(new Set<number>());
  const seen = useRef(new Set<number>());

  // Only a place mostly in view moves, so every change is one someone can see. The wall stops when none is.
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const cells = [...wall.querySelectorAll<HTMLElement>(":scope > .wall-cell")];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const i = cells.indexOf(entry.target as HTMLElement);
          if (entry.intersectionRatio >= 0.6) seen.current.add(i);
          else seen.current.delete(i);
        });
        setIsInView(seen.current.size > 0);
      },
      { threshold: [0, 0.6, 1] },
    );
    cells.forEach((cell) => observer.observe(cell));
    return () => observer.disconnect();
  }, []);

  // A cut wall: a place that starts inside the fade or below it can't be reached, by the pointer or by Tab.
  useLayoutEffect(() => {
    const wall = wallRef.current;
    const box = wall?.parentElement;
    if (!wall || !box || !props.cut) return;
    const bury = () => {
      const top = box.getBoundingClientRect().top;
      const fade = parseFloat(getComputedStyle(box).getPropertyValue("--wall-fade")) || 0;
      const line = box.clientHeight - fade;
      buried.current.clear();
      wall.querySelectorAll<HTMLElement>(":scope > .wall-cell").forEach((cell, i) => {
        const isBuried = cell.getBoundingClientRect().top - top > line;
        cell.inert = isBuried;
        if (isBuried) buried.current.add(i);
      });
    };
    bury();
    const observer = new ResizeObserver(bury);
    observer.observe(wall);
    return () => observer.disconnect();
  }, [props.cut]);

  useEffect(() => {
    if (isPaused || isStill || !isInView || !ORDER.length) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      for (let tries = 0; tries < ORDER.length; tries++) {
        const slot = ORDER[turn.current % ORDER.length]!;
        turn.current += 1;
        if (held.current.has(`pointer ${slot}`) || held.current.has(`focus ${slot}`) || buried.current.has(slot) || !seen.current.has(slot)) continue;
        setCounts((c) => c.map((n, i) => (i === slot ? n + 1 : n)));
        return;
      }
    }, TICK);
    return () => window.clearInterval(id);
  }, [isPaused, isStill, isInView]);

  const leaveFocus = (e: FocusEvent<HTMLElement>, slot: number) => {
    if (!e.currentTarget.contains(e.relatedTarget)) held.current.delete(`focus ${slot}`);
  };

  const wall = (
    <div ref={wallRef} className="wall">
      {SLOTS.map((slot, i) => {
        const { open, beats } = stateOf(slot, counts[i] ?? 0);
        return (
          <div key={slot.name} className="wall-cell">
            <section
              className="wall-piece"
              aria-label={slot.name}
              data-way={slot.way}
              onPointerEnter={() => held.current.add(`pointer ${i}`)}
              onPointerLeave={() => held.current.delete(`pointer ${i}`)}
              onFocus={() => held.current.add(`focus ${i}`)}
              onBlur={(e) => leaveFocus(e, i)}
            >
              {slot.acts.map((act, j) => {
                const piece = (
                  <div className="wall-pad">
                    <act.Piece beat={beats[j] ?? 0} />
                  </div>
                );
                return (
                  <div key={j} className="wall-act" data-open={j === open ? "" : undefined} inert={j !== open}>
                    {act.mode ? <Mode name={act.mode}>{piece}</Mode> : piece}
                  </div>
                );
              })}
            </section>
          </div>
        );
      })}
    </div>
  );

  return (
    <Stack gap={24}>
      {props.cut ? <div className="wall-cut">{wall}</div> : wall}
      <Row gap={8}>
        {props.cut ? <Button href="/blocks/">See all blocks</Button> : null}
        {/* Kept in its place while there is nothing to pause, so the row never moves. */}
        <span className="wall-pause" data-still={isStill ? "" : undefined}>
          <Button variant="plain" onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? "Play" : "Pause"}
          </Button>
        </span>
      </Row>
    </Stack>
  );
}
