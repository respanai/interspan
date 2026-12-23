import { createMemo, Show } from "solid-js";
import { precise, short, type ChartFormat } from "./chart-format";
import { Tooltip } from "./tooltip";

/**
 * A number, short: $4.2K. The exact one, $4,204.50, is under the pointer and is what a screen reader says. A number that is
 * already exact, 840, has no tooltip. It takes the type and color of the words around it, and its figures are of one width.
 */
export function Amount(props: {
  /** The number. A percent is a share: 0.12 is 12%. A duration is in milliseconds. */
  value: number | null | undefined;
  /** What the number is, which says how it is written. */
  format?: ChartFormat;
  /** What is counted, after the exact number: "requests". */
  unit?: string;
  /** What stands where there is no number: "Not read". */
  empty?: string;
}) {
  const said = createMemo(() => {
    const { value, format = "count" } = props;
    if (value === null || value === undefined || !Number.isFinite(value)) return undefined;
    const brief = short(value, format);
    const whole = precise(value, format);
    return { short: brief, whole: brief === whole ? undefined : props.unit ? `${whole} ${props.unit}` : whole };
  });
  return (
    <Show when={said()} fallback={<span class="interspan-amount" data-empty="">{props.empty ?? "—"}</span>}>
      {(it) => (
        <Show when={it().whole} fallback={<span class="interspan-amount">{it().short}</span>}>
          {(whole) => (
            <Tooltip content={whole()}>
              <span class="interspan-amount">
                <span aria-hidden="true">{it().short}</span>
                <span class="interspan-visually-hidden">{whole()}</span>
              </span>
            </Tooltip>
          )}
        </Show>
      )}
    </Show>
  );
}
