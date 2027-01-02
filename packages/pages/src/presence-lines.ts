// The lines of a PresenceMap: a line for each day, midnight to midnight, a gap after each week. No framework, so every build shares them.

import type { Clock } from "./chart-time";
import { isTimeZone, NAMED_DAYS, say, sayDate, sayWeekdays, zoneNameAt } from "./words";

/** A stretch of time someone was active, in ms. */
export type PresenceSpan = { start: number; end: number };

export type PresenceMapProps = {
  /** When someone was active, in order, no two at once. It may run past midnight. Left out while loading: the chart keeps its box and shows nothing. */
  data: readonly PresenceSpan[] | undefined;
  /** The first day and the last, written "2026-12-28". The first is a Monday. */
  first: string;
  last: string;
  /** What it shows, for screen readers and the data table behind it. */
  label: string;
  /** The time zone the days are counted in. Left out, it is the TimeZone around it, or where the reader is. Times are read with its name. */
  timeZone?: string;
};

const DAY = 86_400_000;
const MINUTES = 24 * 60;
/** Between two days, and between two weeks. */
const GAP = 2;
const WEEK_GAP = 8;
/** The minutes over which a stretch comes up out of its line, and goes back. A shorter one meets in its middle. */
const FADE = 15;
/** A pointer this far from a stretch is still on it: one can be a pixel wide. */
const NEAR = 4;

/** The part of a span on one day: its line, and the minutes of the day it runs from and to, as a clock on the wall counts them. */
export type PresencePiece = { line: number; from: number; to: number; span: PresenceSpan };

/** What a Heatmap writes beside its lines. Here it only takes the same room, so that both start at one edge. */
export const presenceRoom = () => NAMED_DAYS.map((line) => ({ at: 0, label: sayWeekdays("short")[line]! }));

/** Every day from the first to the last. */
export function presenceDays(first: string, last: string): string[] {
  const days: string[] = [];
  for (let at = Date.parse(first); at <= Date.parse(last); at += DAY) days.push(new Date(at).toISOString().slice(0, 10));
  return days;
}
export const presenceWeeks = (days: readonly string[]) => Math.max(1, Math.ceil(days.length / 7));

const nextDay = (day: string) => new Date(Date.parse(day) + DAY).toISOString().slice(0, 10);

/** What is drawn, day by day. */
export function presencePieces(spans: readonly PresenceSpan[], days: readonly string[], clock: Clock): PresencePiece[] {
  return days.flatMap((day, line) => {
    const start = clock.timeOf(day);
    const end = clock.timeOf(nextDay(day));
    return spans.flatMap((span) => {
      if (span.end <= start || span.start >= end) return [];
      const from = span.start <= start ? 0 : clock.minuteOf(span.start);
      // Where the clocks go back, a stretch can end at an earlier minute than it began.
      return [{ line, from, to: span.end >= end ? MINUTES : Math.max(from, clock.minuteOf(span.end)), span }];
    });
  });
}

/** How long someone was active each day, for the table behind the chart. */
export function presenceRows(spans: readonly PresenceSpan[], days: readonly string[], clock: Clock) {
  return days.map((day) => {
    const start = clock.timeOf(day);
    const end = clock.timeOf(nextDay(day));
    return { day, active: spans.reduce((ms, s) => ms + Math.max(0, Math.min(s.end, end) - Math.max(s.start, start)), 0) };
  });
}

/** What a screen reader's table counts. */
export const presenceParts = () => [{ key: "active", name: say("Active") }];
export const presenceDay = (day: string) => sayDate(Date.parse(day), { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

/** What the tooltip says of a stretch: all of it, also where it runs past midnight. */
export function presenceTip({ span }: PresencePiece, timeZone: string | undefined) {
  const zone = timeZone && isTimeZone(timeZone) ? timeZone : undefined;
  const time = (t: number) => sayDate(t, { hour: "numeric", minute: "2-digit", timeZone: zone });
  return [{ name: say("Active"), tone: "success" as const, field: true, value: `${time(span.start)} – ${time(span.end)}${zone ? ` ${zoneNameAt(zone, span.start)}` : ""}` }];
}

/** How far into a piece its ends fade, in percent. What goes on past midnight has no end there. */
function fadeOf({ from, to }: PresencePiece) {
  const wide = Math.max(1, to - from);
  const part = (minutes: number) => Math.round((Math.min(minutes, FADE) / wide) * 100);
  const isCut = { start: from === 0, end: to === MINUTES };
  const half = isCut.start || isCut.end ? wide : wide / 2;
  return { up: isCut.start ? 0 : part(half), down: isCut.end ? 100 : 100 - part(half) };
}
export type PresenceFade = ReturnType<typeof fadeOf>;
export const fadeName = ({ up, down }: PresenceFade) => `${up}-${down}`;
/** Each way to fade once, as few stretches have one of their own. */
export const fadesOf = (spans: readonly { fade: PresenceFade }[]) => [...new Map(spans.map(({ fade }) => [fadeName(fade), fade])).values()];

/** Where the lines and what is on them stand in a plot of a size presence-map.css sets. */
export function presenceGrid(pieces: readonly PresencePiece[], days: readonly string[], width: number, height: number) {
  const weeks = presenceWeeks(days);
  const pitch = (height + GAP - (weeks - 1) * (WEEK_GAP - GAP)) / (weeks * 7);
  const tall = Math.max(1, pitch - GAP);
  const yOf = (line: number) => line * pitch + Math.floor(line / 7) * (WEEK_GAP - GAP);
  const boxOf = ({ line, from, to }: PresencePiece) => {
    // However short, it is a pixel wide, and it ends in the plot.
    const wide = Math.max(1, ((to - from) / MINUTES) * width);
    return { x: Math.min((from / MINUTES) * width, width - wide), y: yOf(line), width: wide, height: tall };
  };
  const pathOf = (boxes: readonly { x: number; y: number; width: number }[]) => boxes.map((b) => `M${b.x},${b.y}h${b.width}v${tall}h${-b.width}z`).join("");
  return {
    boxOf,
    /** The days themselves. Those still to come have no line. */
    lines: pathOf(days.map((_, line) => ({ x: 0, y: yOf(line), width }))),
    /** What is on them, each with how it fades. */
    spans: pieces.map((piece) => ({ ...boxOf(piece), fade: fadeOf(piece) })),
    /** The stretch under a point, or the nearest one beside it. */
    pieceAt(x: number, y: number): number | null {
      const line = days.findIndex((_, i) => y < yOf(i) + tall + GAP / 2);
      let best: number | null = null;
      let least = NEAR;
      pieces.forEach((piece, i) => {
        if (piece.line !== line) return;
        const box = boxOf(piece);
        const off = Math.max(box.x - x, x - box.x - box.width, 0);
        if (off < least) [best, least] = [i, off];
      });
      return best;
    },
    /** The stretch a key moves to: the next one or the last, or the nearest in time on another day. At an edge it stays. */
    move(key: string, now: number | null): number | undefined {
      if (!pieces.length) return undefined;
      const end = pieces.length - 1;
      if (key === "Home") return 0;
      if (key === "End") return end;
      const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[key];
      const at = now === null ? undefined : pieces[now];
      if (!by) return undefined;
      if (now === null || !at) return by > 0 ? 0 : end;
      if (key === "ArrowRight" || key === "ArrowLeft") return Math.min(end, Math.max(0, now + by));
      const beyond = pieces.filter((p) => (p.line - at.line) * by > 0);
      const line = by > 0 ? beyond[0]?.line : beyond.at(-1)?.line;
      const middle = (p: PresencePiece) => (p.from + p.to) / 2;
      const nearest = beyond.filter((p) => p.line === line).sort((a, b) => Math.abs(middle(a) - middle(at)) - Math.abs(middle(b) - middle(at)))[0];
      return nearest ? pieces.indexOf(nearest) : now;
    },
  };
}
