"use client";
import { RADAR_FRAME, RADAR_HEIGHT, RADAR_WIDTH, radarShape, type RadarChartProps, type RadarPart } from "./radar";
import { flag } from "./flag";
import { say } from "./words";

/**
 * Six things measured on one scale, as one shape: what someone or something is strong at, and where it is not. The dashed
 * hexagon halfway out is what it is read against, such as the typical teammate, or with `against` someone else's shape is.
 * What is not measured leaves the shape open.
 */
export function RadarChart(props: RadarChartProps) {
  const { data, onChange } = props;
  const shape = radarShape(data);
  const isLoading = data.some((part) => part.value === undefined);
  const words = ({ name, value }: RadarPart) => (
    <>
      <span className="interspan-radar-name">{name}</span>
      <span className="interspan-radar-value" data-muted={typeof value === "number" ? undefined : ""}>
        {value === undefined ? "\u00a0" : value === null ? (
          <>
            <span aria-hidden="true">—</span>
            <span className="interspan-visually-hidden">{say("Not counted")}</span>
          </>
        ) : (
          Math.round(value)
        )}
      </span>
    </>
  );
  return (
    <figure className="interspan-radar" aria-label={props.label} aria-busy={isLoading || undefined}>
      <div className="interspan-radar-body">
        <svg className="interspan-radar-svg" viewBox={`0 0 ${RADAR_WIDTH} ${RADAR_HEIGHT}`} aria-hidden="true">
          <path className="interspan-radar-grid" d={RADAR_FRAME.rings + RADAR_FRAME.spokes} />
          <path className="interspan-radar-grid" data-edge="" d={RADAR_FRAME.edge} />
          {shape.field ? <path className="interspan-radar-field" d={shape.field} /> : null}
          <path className="interspan-radar-middle" data-other={flag(Boolean(props.against))} d={props.against ? radarShape(props.against).edge : RADAR_FRAME.middle} />
          <path className="interspan-radar-edge" d={shape.edge} />
          {shape.points.map(({ name, at: [x, y] }) => (
            <path key={name} className="interspan-radar-point" data-chosen={name === props.value ? "" : undefined} d={`M${x} ${y}h0`} />
          ))}
        </svg>
        {data.map((part) =>
          onChange ? (
            <button key={part.name} type="button" className="interspan-radar-part" aria-pressed={part.name === props.value} onClick={() => onChange(part.name)}>
              {words(part)}
            </button>
          ) : (
            <p key={part.name} className="interspan-radar-part">
              {words(part)}
            </p>
          ),
        )}
      </div>
      <figcaption className="interspan-radar-keys">
        <span className="interspan-radar-key">{props.names.own}</span>
        <span className="interspan-radar-key" data-middle={props.against ? "other" : ""}>
          {props.names.middle}
        </span>
      </figcaption>
    </figure>
  );
}
