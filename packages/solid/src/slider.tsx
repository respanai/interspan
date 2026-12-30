import { createUniqueId, onMount, Show, untrack } from "solid-js";
import { adviseRange } from "./advice";
import { compact, type ChartFormat } from "./chart-format";
import { passThrough, type ControlPassThroughProps } from "./flag";
import { hold, ownValue, type OwnValue } from "./own-value";

/**
 * A value along a range, set by dragging: zoom, volume, a threshold. A hairline track, a square thumb in ink.
 * The label is read out; give `hideLabel` where the row around it already says what it is. `format` shows the value
 * after the track, in a width kept for the longest value, so the track never moves as it changes.
 * Give `value` and `onChange` to own it, or `defaultValue` to let it keep its own.
 */
export function Slider(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** The label is read out but not shown, where the row around it already says what it is. */
  hideLabel?: boolean;
  /** The least it can be. */
  min: number;
  /** The most it can be. */
  max: number;
  /** How far apart the values stand: 1 when left out. */
  step?: number;
  /** Shows the value after the track, written as a Meter writes it: count, money, percent (of 1) or duration. A count
   * keeps as many decimals as `step` has, so 0.7 and 1.0 line up. Leave it out where the page shows the value. */
  format?: ChartFormat;
  /** Shown, not moved: a value this person may not change. */
  disabled?: boolean;
} & OwnValue<number> & ControlPassThroughProps) {
  const id = createUniqueId();
  onMount(() => adviseRange(props));
  const [value, setValue] = ownValue<number>(props, untrack(() => props.min));
  // A step of nothing would leave the thumb where it is.
  const step = () => (props.step && props.step > 0 ? props.step : 1);
  const share = () => (props.max > props.min ? Math.min(1, Math.max(0, (value() - props.min) / (props.max - props.min))) : 0);
  const write = (v: number) => written(v, props.format ?? "count", step());
  const widest = () => Math.max(write(props.min).length, write(props.max).length);
  return (
    <div class="interspan-slider" data-value={props.format ? "" : undefined}>
      <label for={id} class={props.hideLabel ? "interspan-visually-hidden" : undefined}>
        {props.label}
      </label>
      <input
        id={id}
        {...passThrough(props)}
        type="range"
        min={props.min}
        max={props.max}
        step={step()}
        value={value()}
        disabled={props.disabled}
        onInput={(e) => {
          setValue(Number(e.currentTarget.value));
          hold(e.currentTarget, String(value()));
        }}
        style={{ "--interspan-slider-share": String(share()) }}
      />
      <Show when={props.format}>
        <output for={id} style={{ "--interspan-slider-widest": String(widest()) }}>
          {write(value())}
        </output>
      </Show>
    </div>
  );
}

/** A count to the step's decimals; anything else as a Meter writes it. */
function written(v: number, format: ChartFormat, step: number) {
  if (format !== "count") return compact(v, format);
  const decimals = (String(step).split(".")[1] ?? "").length;
  return v.toFixed(decimals);
}
