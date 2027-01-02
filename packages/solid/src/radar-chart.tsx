import { createMemo, For, Show } from "solid-js";
import { RADAR_FRAME, RADAR_HEIGHT, RADAR_WIDTH, radarShape, type RadarChartProps, type RadarPart } from "./radar";
import { flag } from "./flag";
import { say } from "./words";

/**
 * Six things measured on one scale, as one shape: what someone or something is strong at, and where it is not. The dashed
 * hexagon halfway out is what it is read against, such as the typical teammate, or with `against` someone else's shape is.
 * What is not measured leaves the shape open.
 */
export function RadarChart(props: RadarChartProps) {
  const shape = createMemo(() => radarShape(props.data));
  const isLoading = () => props.data.some((part) => part.value === undefined);
  const Words = (own: { part: RadarPart }) => (
    <>
      <span class="interspan-radar-name">{own.part.name}</span>
      <span class="interspan-radar-value" data-muted={typeof own.part.value === "number" ? undefined : ""}>
        <Show
          when={own.part.value !== null}
          fallback={
            <>
              <span aria-hidden="true">—</span>
              <span class="interspan-visually-hidden">{say("Not counted")}</span>
            </>
          }
        >
          {typeof own.part.value === "number" ? Math.round(own.part.value) : "\u00a0"}
        </Show>
      </span>
    </>
  );
  return (
    <figure class="interspan-radar" aria-label={props.label} aria-busy={isLoading() || undefined}>
      <div class="interspan-radar-body">
        <svg class="interspan-radar-svg" viewBox={`0 0 ${RADAR_WIDTH} ${RADAR_HEIGHT}`} aria-hidden="true">
          <path class="interspan-radar-grid" d={RADAR_FRAME.rings + RADAR_FRAME.spokes} />
          <path class="interspan-radar-grid" data-edge="" d={RADAR_FRAME.edge} />
          <Show when={shape().field}>{(d) => <path class="interspan-radar-field" d={d()} />}</Show>
          <path class="interspan-radar-middle" data-other={flag(Boolean(props.against))} d={props.against ? radarShape(props.against).edge : RADAR_FRAME.middle} />
          <path class="interspan-radar-edge" d={shape().edge} />
          <For each={shape().points}>{(point) => <path class="interspan-radar-point" data-chosen={point.name === props.value ? "" : undefined} d={`M${point.at[0]} ${point.at[1]}h0`} />}</For>
        </svg>
        <For each={props.data}>
          {(part) => (
            <Show
              when={props.onChange}
              fallback={
                <p class="interspan-radar-part">
                  <Words part={part} />
                </p>
              }
            >
              {(onChange) => (
                <button type="button" class="interspan-radar-part" aria-pressed={part.name === props.value} onClick={() => onChange()(part.name)}>
                  <Words part={part} />
                </button>
              )}
            </Show>
          )}
        </For>
      </div>
      <figcaption class="interspan-radar-keys">
        <span class="interspan-radar-key">{props.names.own}</span>
        <span class="interspan-radar-key" data-middle={props.against ? "other" : ""}>
          {props.names.middle}
        </span>
      </figcaption>
    </figure>
  );
}
