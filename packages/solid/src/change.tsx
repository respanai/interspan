import { Show } from "solid-js";
import { changeOf, type GoodWhen } from "./change-of";
import { say } from "./words";

/**
 * How a number moved against another: +17.5%, or −0.8 pts for a rate. Green when it is good and red when it is bad,
 * which for costs, errors and latency means down: say so with `goodWhen="down"`. neither keeps it gray, for a volume that
 * is neither. With no value it shows nothing.
 */
export function Change(props: {
  /** The share it moved by: 0.175 is +17.5%. From ten times over it reads as a multiple, 28×. */
  value: number | null | undefined;
  /** points for a rate, whose change is a difference: 0.004 is +0.4 pts. */
  unit?: "percent" | "points";
  /** Which way is good, which picks the color of a change. */
  goodWhen?: GoodWhen;
  /** Read out after it: what it is measured against. */
  against?: string;
}) {
  const change = () => (typeof props.value === "number" && Number.isFinite(props.value) ? changeOf(props.value, props.unit ?? "percent", props.goodWhen ?? "up") : null);
  return (
    <Show when={change()}>
      {(c) => (
        <span class="interspan-change" data-tone={c().tone}>
          {c().text}
          <span class="interspan-visually-hidden"> {say("against {what}", { what: props.against ?? say("the period before") })}</span>
        </span>
      )}
    </Show>
  );
}
