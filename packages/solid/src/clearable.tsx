import { Show, type JSX } from "solid-js";
import type { ButtonSize } from "./button";
import { say } from "./words";

/**
 * A picker's button and the cross that clears it, a hairline of paper apart, so they read as one control and stay two stops.
 * The cross is there only while there is something to clear.
 */
export function Clearable(props: { label: string; size: ButtonSize; variant: "secondary" | "plain"; disabled?: boolean; onClear: (() => void) | undefined; children: JSX.Element }) {
  return (
    <span class="interspan-clearable">
      {props.children}
      <Show when={props.onClear}>
        <button type="button" class="interspan-button interspan-clearable-clear" data-size={props.size} data-variant={props.variant} data-icon-only="" aria-label={say("Clear {label}", { label: props.label })} disabled={props.disabled} onClick={() => props.onClear?.()}>
          <span class="interspan-clearable-cross" aria-hidden="true" />
        </button>
      </Show>
    </span>
  );
}
