import { createUniqueId, For, Show } from "solid-js";
import { Kbd } from "./kbd";

/** keys: the tool's shortcut, shown as a cap after the words inside the segment ("A", "I"). */
export type SegmentedOption = { value: string; label: string; keys?: string };

/**
 * Two to five modes of one tool, side by side, one chosen: Select or Draw, Track or Note. The chosen one is filled, the
 * others are words; every segment keeps its width whichever is chosen, so the row never moves. Arrow keys move the choice.
 * A choice among things to filter or show is a Picker; this is for a tool's mode, always in view.
 */
export function Segmented(props: {
  label: string;
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  /** Shown, not pressable: while the choice cannot change, such as during a request. */
  disabled?: boolean;
  /** The label is read out but not shown, as a tool in a toolbar: so unless this is false. False shows it over the options, as a field's label stands, where it is a setting in a form. */
  hideLabel?: boolean;
  /** @deprecated Use `hideLabel={false}`. */
  showLabel?: boolean;
}) {
  let row!: HTMLDivElement;
  const labelId = createUniqueId();
  const move = (e: KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = props.options.length;
    const next = props.options[(i + step + n) % n];
    if (!next) return;
    props.onChange(next.value);
    row.querySelectorAll<HTMLButtonElement>("button")[(i + step + n) % n]?.focus();
  };
  const hasLabel = () => props.hideLabel === false || props.showLabel;
  const group = () => (
    <div
      ref={row}
      class="interspan-segmented"
      role="radiogroup"
      aria-label={hasLabel() ? undefined : props.label}
      aria-labelledby={hasLabel() ? labelId : undefined}
    >
      <For each={props.options}>
        {(o, i) => (
          <button
            type="button"
            role="radio"
            aria-checked={o.value === props.value}
            tabIndex={o.value === props.value ? 0 : -1}
            disabled={props.disabled}
            onClick={() => props.onChange(o.value)}
            onKeyDown={(e) => move(e, i())}
          >
            {o.label}
            <Show when={o.keys}>{(keys) => <Kbd>{keys()}</Kbd>}</Show>
          </button>
        )}
      </For>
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
