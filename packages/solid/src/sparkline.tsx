import { createMemo, createSignal, Show } from "solid-js";
import { Portal } from "solid-js/web";
import { exact, type ChartFormat, type ChartTone } from "./chart-format";
import { createPlacement, floatingHost } from "./float";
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
  values: readonly (number | null)[];
  tone?: ChartTone;
  brand?: ProviderName;
  label?: string;
  format?: ChartFormat;
  /** What each value is, in order: "Dec 3", "14:00". Shown in the tip above the value. */
  points?: readonly string[];
}) {
  const [active, setActive] = createSignal<number | null>(null);
  // The tip stands over the whole line at the point's x, so it never covers the line it reads.
  const [column, setColumn] = createSignal<HTMLSpanElement>();
  const isOpen = () => active() !== null && column() !== undefined;
  // Placed again whenever the point moves, as the column moves with it.
  const [, setFloating] = createPlacement(isOpen, () => (active(), column()), "top");
  const line = createMemo(() => {
    const values = props.values;
    const known = values.filter((v): v is number => v !== null);
    if (known.length < 2) return null;
    const lo = Math.min(...known);
    const hi = Math.max(...known);
    const last = values.length - 1;
    // A flat trend sits in the middle; otherwise the lowest value is the bottom and the highest the top.
    const yOf = (v: number) => (hi === lo ? 0.5 : 1 - (v - lo) / (hi - lo));
    let d = "";
    let open = false;
    values.forEach((v, i) => {
      if (v === null) {
        open = false;
        return;
      }
      d += `${open ? "L" : "M"}${((i / last) * WIDTH).toFixed(2)},${(yOf(v) * HEIGHT).toFixed(2)}`;
      open = true;
    });
    return { d, last, yOf, latest: values.findLastIndex((v) => v !== null) };
  });
  const shown = () => active() ?? line()?.latest ?? 0;
  const value = () => props.values[shown()] ?? null;
  // The nearest value that is known, so a gap in the line never shows an empty tip.
  const onPointer = (e: PointerEvent & { currentTarget: HTMLSpanElement }) => {
    const last = line()?.last ?? 0;
    const r = e.currentTarget.getBoundingClientRect();
    const wanted = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * last);
    let best: number | null = null;
    props.values.forEach((v, i) => {
      if (v !== null && (best === null || Math.abs(i - wanted) < Math.abs(best - wanted))) best = i;
    });
    setActive(best);
  };
  const host = () => floatingHost(column(), isOpen());
  return (
    <Show when={line()} fallback={<span class="interspan-sparkline" aria-hidden="true" />}>
      {(l) => (
        <span
          class="interspan-sparkline"
          data-tone={props.tone}
          data-shade={props.brand}
          data-active={active() === null ? undefined : ""}
          role={props.label ? "img" : undefined}
          aria-label={props.label}
          aria-hidden={props.label ? undefined : "true"}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setActive(null)}
        >
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={l().d} />
          </svg>
          <Show when={value() !== null}>
            <span class="interspan-sparkline-dot" style={{ left: `${(shown() / l().last) * 100}%`, top: `${l().yOf(value() ?? 0) * 100}%` }} />
          </Show>
          <Show when={active() !== null}>
            <span ref={setColumn} class="interspan-sparkline-column" style={{ left: `${((active() ?? 0) / l().last) * 100}%` }} />
          </Show>
          <Show when={value() !== null && host().container}>
            {(container) => (
              <Portal mount={container()}>
                <div ref={setFloating} popover="manual" class="interspan interspan-tooltip interspan-sparkline-tip" data-mode={host().mode} data-instant="" aria-hidden="true">
                  <Show when={props.points?.[shown()]}>{(point) => <span>{point()}</span>}</Show>
                  <b>{exact(value(), props.format ?? "count")}</b>
                </div>
              </Portal>
            )}
          </Show>
        </span>
      )}
    </Show>
  );
}
