import { createUniqueId } from "solid-js";

/**
 * A value along a range, set by dragging: zoom, volume, a threshold. A hairline track, a square thumb in ink.
 * The label is read out; give `hideLabel` where the row around it already says what it is.
 */
export function Slider(props: {
  label: string;
  hideLabel?: boolean;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  const id = createUniqueId();
  const share = () => (props.max > props.min ? (props.value - props.min) / (props.max - props.min) : 0);
  return (
    <div class="interspan-slider">
      <label for={id} class={props.hideLabel ? "interspan-visually-hidden" : undefined}>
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
        onInput={(e) => props.onChange(Number(e.currentTarget.value))}
        style={{ "--interspan-slider-share": String(share()) }}
      />
    </div>
  );
}
