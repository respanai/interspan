"use client";
import { useId, type CSSProperties } from "react";
import { compact, type ChartFormat } from "./chart-format";

/**
 * A value along a range, set by dragging: zoom, volume, a threshold. A hairline track, a square thumb in ink.
 * The label is read out; give `hideLabel` where the row around it already says what it is. `format` shows the value
 * after the track, in a width kept for the longest value, so the track never moves as it changes.
 */
export function Slider(props: {
  label: string;
  hideLabel?: boolean;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  /** Shows the value after the track, written as a Meter writes it: count, money, percent (of 1) or duration. A count
   * keeps as many decimals as `step` has, so 0.7 and 1.0 line up. Leave it out where the page shows the value. */
  format?: ChartFormat;
  disabled?: boolean;
}) {
  const id = useId();
  const share = props.max > props.min ? (props.value - props.min) / (props.max - props.min) : 0;
  const write = (v: number) => written(v, props.format ?? "count", props.step ?? 1);
  const widest = Math.max(write(props.min).length, write(props.max).length);
  return (
    <div className="interspan-slider" data-value={props.format ? "" : undefined}>
      <label htmlFor={id} className={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        disabled={props.disabled}
        onChange={(e) => props.onChange(Number(e.currentTarget.value))}
        style={{ "--interspan-slider-share": share } as CSSProperties}
      />
      {props.format ? (
        <output htmlFor={id} style={{ "--interspan-slider-widest": widest } as CSSProperties}>
          {write(props.value)}
        </output>
      ) : null}
    </div>
  );
}

/** A count to the step's decimals; anything else as a Meter writes it. */
function written(v: number, format: ChartFormat, step: number) {
  if (format !== "count") return compact(v, format);
  const decimals = (String(step).split(".")[1] ?? "").length;
  return v.toFixed(decimals);
}
