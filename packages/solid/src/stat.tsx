import { Show } from "solid-js";
import { compact, exact, type ChartFormat } from "./chart-format";
import { Sparkline } from "./sparkline";

/**
 * One number with its label, and how it moved against the period before. The change is green when it is good and red when it is bad,
 * which for costs, errors and latency means down: say so with `goodWhen="down"`.
 */
export function Stat(props: {
  label: string;
  /** Left out while loading: the label stays and the number's place is kept. */
  value: number | undefined;
  format?: ChartFormat;
  /** The same measure, the period before. */
  previous?: number;
  goodWhen?: "up" | "down";
  /** The values that led here, drawn under the number. */
  trend?: readonly (number | null)[];
}) {
  const format = () => props.format ?? "count";
  const rounded = () => {
    const change = props.value !== undefined && props.previous ? (props.value - props.previous) / Math.abs(props.previous) : null;
    return change === null ? null : Math.round(change * 1000) / 10;
  };
  const tone = () => {
    const r = rounded();
    return r === null || r === 0 ? undefined : (r > 0) === ((props.goodWhen ?? "up") === "up") ? "success" : "error";
  };
  return (
    <div class="interspan-stat">
      <p class="interspan-stat-label">{props.label}</p>
      <p class="interspan-stat-value" title={props.value === undefined ? undefined : exact(props.value, format())}>
        {props.value === undefined ? " " : compact(props.value, format())}
      </p>
      <Show when={props.previous !== undefined}>
        <p class="interspan-stat-change" data-tone={tone()}>
          {(() => {
            const r = rounded();
            return r === null ? " " : `${r > 0 ? "+" : r < 0 ? "−" : ""}${Math.abs(r)}%`;
          })()}
          <span class="interspan-visually-hidden"> against the period before</span>
        </p>
      </Show>
      <Show when={props.trend}>{(trend) => <Sparkline values={trend()} format={format()} />}</Show>
    </div>
  );
}
