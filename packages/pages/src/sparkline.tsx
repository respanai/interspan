"use client";
import { useState, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { exact, highest, lonePoints, lowest, pathOf, type ChartFormat, type ChartTone } from "./chart-format";
import { floatingHost, usePlacement } from "./float";
import type { ProviderName } from "./provider-logo";

const WIDTH = 100;
const HEIGHT = 24;

/**
 * A trend in the space of a word: no axes, no numbers. It fills the width it is given, at the sparkline height.
 * A dot marks the latest value. Under the pointer a dot follows the line and a tip reads the value there, with its name from
 * `points` (the day or the hour) when given; `format` says what the numbers are.
 * `tone` colors it by outcome; `brand` in a provider's own color, for a row about that provider.
 * With a `label` it is an image that names its trend; without one it is decoration, and the text beside it carries the numbers.
 */
export function Sparkline(props: {
  /** The numbers, in order. null leaves a gap. */
  values: readonly (number | null)[];
  /** What it means, which picks its color. */
  tone?: ChartTone;
  /** Drawn in this provider's own color. */
  brand?: ProviderName;
  /** What it is, in a few words. Read out where it is not shown. */
  label?: string;
  /** What the numbers are, which says how they are written. */
  format?: ChartFormat;
  /** What each value is, in order: "Dec 3", "2:00 PM". Shown in the tip above the value. */
  points?: readonly string[];
}) {
  const [active, setActive] = useState<number | null>(null);
  // The tip stands over the whole line at the point's x, so it never covers the line it reads.
  const [column, setColumn] = useState<HTMLSpanElement | null>(null);
  const isOpen = active !== null && column !== null;
  const floating = usePlacement(isOpen, column, "top");
  const known = props.values.filter((v): v is number => v !== null);
  if (known.length === 0) return <span className="interspan-sparkline" aria-hidden="true" />;
  const lo = lowest(known);
  const hi = highest(known);
  // One value alone stands at the end, where the latest does.
  const last = Math.max(1, props.values.length - 1);
  // A flat trend sits in the middle; otherwise the lowest value is the bottom and the highest the top.
  const yOf = (v: number) => (hi === lo ? 0.5 : 1 - (v - lo) / (hi - lo));
  const xOf = (i: number) => (props.values.length === 1 ? 1 : i / last);
  const points = props.values.map((v, i) => (v === null ? null : ([xOf(i) * WIDTH, yOf(v) * HEIGHT] as const)));
  const d = `${pathOf(points)}${lonePoints(points)}`;
  const latest = props.values.findLastIndex((v) => v !== null);
  const shown = active ?? latest;
  const value = props.values[shown] ?? null;
  const at = (i: number, v: number) => ({ left: `${xOf(i) * 100}%`, top: `${yOf(v) * 100}%` }) as CSSProperties;
  // The nearest value that is known, so a gap in the line never shows an empty tip.
  const onPointer = (e: PointerEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const wanted = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * last);
    let best: number | null = null;
    props.values.forEach((v, i) => {
      if (v !== null && (best === null || Math.abs(i - wanted) < Math.abs(best - wanted))) best = i;
    });
    setActive(best);
  };
  const { mode, container } = floatingHost(column, isOpen);
  return (
    <span
      className="interspan-sparkline"
      data-tone={props.tone}
      data-shade={props.brand}
      data-active={active === null ? undefined : ""}
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerLeave={() => setActive(null)}
    >
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={d} />
      </svg>
      {value !== null ? <span className="interspan-sparkline-dot" style={at(shown, value)} /> : null}
      {active !== null ? <span key={active} ref={setColumn} className="interspan-sparkline-column" style={{ left: `${xOf(active) * 100}%` }} /> : null}
      {isOpen && container && value !== null
        ? createPortal(
            <div ref={floating} popover="manual" className="interspan interspan-tooltip interspan-sparkline-tip" data-mode={mode} data-instant="" aria-hidden="true">
              {props.points?.[shown] ? <span>{props.points[shown]}</span> : null}
              <b>{exact(value, props.format ?? "count")}</b>
            </div>,
            container,
          )
        : null}
    </span>
  );
}
