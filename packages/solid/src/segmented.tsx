import { createUniqueId, Show, untrack } from "solid-js";
import { Keyed } from "./keyed";
import { passThrough, type ControlPassThroughProps } from "./flag";
import { Kbd } from "./kbd";
import { readingKey } from "./tab-stops";
import { ownValue, type OwnValue } from "./own-value";

/** keys: the tool's shortcut, shown as a cap after the words inside the segment ("A", "I"). */
export type SegmentedOption = { value: string; label: string; keys?: string };

/**
 * Two to five modes of one tool, side by side, one chosen: Select or Draw, Track or Note. The chosen one is filled, the
 * others are words; every segment keeps its width whichever is chosen, so the row never moves. Arrow keys move the choice.
 * A choice among things to filter or show is a Picker; this is for a tool's mode, always in view.
 * Give `value` and `onChange` to own it, or `defaultValue` to let it keep its own: the first option when left out.
 */
export function Segmented(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** What can be chosen, in order. */
  options: SegmentedOption[];
  /** Shown, not pressable: while the choice cannot change, such as during a request. */
  disabled?: boolean;
  /** The label is read out but not shown, as a tool in a toolbar: so unless this is false. False shows it over the options, as a field's label stands, where it is a setting in a form. */
  hideLabel?: boolean;
  /** @deprecated Use `hideLabel={false}`. */
  showLabel?: boolean;
} & OwnValue<string> & ControlPassThroughProps) {
  const [value, setValue] = ownValue<string>(props, untrack(() => props.options[0]?.value ?? ""));
  // With none of them chosen, Tab still reaches the first.
  const stop = () => Math.max(0, props.options.findIndex((o) => o.value === value()));
  let row!: HTMLDivElement;
  const labelId = createUniqueId();
  const move = (e: KeyboardEvent, i: number) => {
    const key = readingKey(e);
    const step = key === "ArrowRight" || key === "ArrowDown" ? 1 : key === "ArrowLeft" || key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = props.options.length;
    const next = props.options[(i + step + n) % n];
    if (!next) return;
    setValue(next.value);
    row.querySelectorAll<HTMLButtonElement>("button")[(i + step + n) % n]?.focus();
  };
  const hasLabel = () => props.hideLabel === false || props.showLabel;
  const group = () => (
    <div
      ref={row}
      class="interspan-segmented"
      {...passThrough(props)}
      role="radiogroup"
      aria-label={hasLabel() ? undefined : props.label}
      aria-labelledby={hasLabel() ? labelId : undefined}
    >
      <Keyed each={props.options} by={(o) => o.value}>
        {(o, i) => (
          <button
            type="button"
            role="radio"
            aria-checked={o().value === value()}
            tabIndex={i() === stop() ? 0 : -1}
            disabled={props.disabled}
            onClick={() => setValue(o().value)}
            onKeyDown={(e) => move(e, i())}
          >
            {o().label}
            <Show when={o().keys}>{(keys) => <Kbd>{keys()}</Kbd>}</Show>
          </button>
        )}
      </Keyed>
    </div>
  );
  return (
    <Show when={hasLabel()} fallback={group()}>
      <div class="interspan-segmented-field">
        <span class="interspan-segmented-label" id={labelId}>
          {props.label}
        </span>
        {group()}
      </div>
    </Show>
  );
}
